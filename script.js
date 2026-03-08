// LiCi-2 6LoWPAN Security Dashboard - Script Logic

document.addEventListener('DOMContentLoaded', () => {

    // UPTIME COUNTER
    const uptimeEl = document.getElementById('sys-uptime');
    let startTime = Date.now();
    setInterval(() => {
        let diff = Math.floor((Date.now() - startTime) / 1000);
        let h = String(Math.floor(diff / 3600)).padStart(2, '0');
        let m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
        let s = String(diff % 60).padStart(2, '0');
        uptimeEl.textContent = `UPTIME: ${h}:${m}:${s}`;
    }, 1000);

    // ELEMENTS
    const btnEncrypt = document.getElementById('btn-encrypt');
    const btnDecrypt = document.getElementById('btn-decrypt');
    const inputPlaintext = document.getElementById('plaintext');
    const inputKey = document.getElementById('secretKey');
    const outputResult = document.getElementById('output-result');
    
    // VISUALIZATION ELEMENTS
    const roundProgressBar = document.getElementById('round-progressbar');
    const roundCounter = document.getElementById('round-counter');
    const valPl = document.getElementById('val-pl');
    const valPr = document.getElementById('val-pr');
    const opStatusText = document.getElementById('op-current-action');
    const metricTime = document.getElementById('metric-time');
    const metricThroughput = document.getElementById('metric-throughput');

    // NETWORK ELEMENTS
    const simPacket = document.getElementById('sim-packet');
    const nodes = {
        sensor: document.getElementById('node-sensor'),
        enc: document.getElementById('node-enc'),
        mesh: document.getElementById('node-6lowpan'),
        gateway: document.getElementById('node-gateway'),
        server: document.getElementById('node-server')
    };

    // CHARTS
    let timeChart, throughputChart;

    function initCharts() {
        const ctxTime = document.getElementById('timeChart').getContext('2d');
        const ctxThroughput = document.getElementById('throughputChart').getContext('2d');

        Chart.defaults.color = '#64748b';
        Chart.defaults.font.family = 'Inter';

        timeChart = new Chart(ctxTime, {
            type: 'bar',
            data: {
                labels: ['AES-128', 'ASCON', 'LiCi-2'],
                datasets: [{
                    label: 'Execution Time (ms)',
                    data: [15.4, 8.2, 0], // placeholders
                    backgroundColor: ['rgba(100, 116, 139, 0.7)', 'rgba(139, 92, 246, 0.7)', 'rgba(0, 240, 255, 0.7)'],
                    borderColor: ['#64748b', '#8b5cf6', '#00f0ff'],
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { grid: { display: false } }
                }
            }
        });

        throughputChart = new Chart(ctxThroughput, {
            type: 'bar',
            data: {
                labels: ['AES-128', 'ASCON', 'LiCi-2'],
                datasets: [{
                    label: 'Throughput (Kbps)',
                    data: [120.5, 185.3, 0], // placeholders
                    backgroundColor: ['rgba(100, 116, 139, 0.7)', 'rgba(139, 92, 246, 0.7)', 'rgba(255, 193, 7, 0.7)'],
                    borderColor: ['#64748b', '#8b5cf6', '#ffc107'],
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    initCharts();

    // UTILS
    function hexEncode(str) {
        let hex = '';
        for(let i=0; i<str.length; i++) {
            let h = str.charCodeAt(i).toString(16);
            if(h.length < 2) h = '0' + h;
            hex += h;
        }
        return hex.toUpperCase();
    }

    function hexDecode(hex) {
        let str = '';
        for (let i = 0; i < hex.length; i += 2) {
            str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
        }
        return str;
    }

    function simulatedCipher(text, key) {
        let out = '';
        for(let i = 0; i < text.length; i++) {
            // Simple XOR with key for reversible simulation
            out += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
        }
        return out;
    }

    function generateRandomHex(length) {
        let result = '';
        const characters = '0123456789ABCDEF';
        for (let i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        return result;
    }

    // ANIMATE UPDATE VALUE
    async function updateValueBox(box, newValue) {
        box.classList.add('updating');
        box.textContent = newValue;
        await new Promise(r => setTimeout(r, 100));
        box.classList.remove('updating');
    }

    // ACTIVATE ICON
    async function blinkIcon(stepId) {
        const icon = document.querySelector(`#${stepId} .op-icon`);
        if(icon) {
            icon.classList.add('active');
            await new Promise(r => setTimeout(r, 100));
            icon.classList.remove('active');
        }
    }

    // NETWORK ANIMATION SEQUENCE
    async function runNetworkAnimation(isEncrypting) {
        simPacket.className = 'data-packet transmitting'; // Reset
        simPacket.innerHTML = '<i class="bi bi-file-earmark-text-fill text-light"></i>';
        
        const nodeElements = [nodes.sensor, nodes.enc, nodes.mesh, nodes.gateway, nodes.server];
        
        // Disable nodes
        nodeElements.forEach(n => n.querySelector('.node-icon').classList.remove('active'));

        // Positions approx based on UI structure (would be calculated dynamically in real prod, using fixed % for ease here)
        const positions = [
            '10%', // sensor
            '30%', // engine
            '50%', // mesh
            '70%', // gateway
            '90%'  // server
        ];

        for (let i = 0; i < positions.length; i++) {
            simPacket.style.left = positions[i];
            nodeElements[i].querySelector('.node-icon').classList.add('active');
            
            await new Promise(r => setTimeout(r, 800)); // wait for move
            
            // Apply transformations based on node
            if(i === 1) { // Engine
                if(isEncrypting) {
                    simPacket.classList.add('encrypted');
                    simPacket.innerHTML = '<i class="bi bi-file-earmark-lock2-fill text-dark"></i>';
                }
            } else if (i === 3) { // Gateway
                if(isEncrypting) {
                    simPacket.className = 'data-packet transmitting decrypted';
                    simPacket.innerHTML = '<i class="bi bi-file-earmark-text-fill text-light"></i>';
                }
            }

            if(i < positions.length - 1) {
                nodeElements[i].querySelector('.node-icon').classList.remove('active');
            }
        }
        
        setTimeout(() => {
            simPacket.classList.remove('transmitting');
            nodeElements[positions.length - 1].querySelector('.node-icon').classList.remove('active');
        }, 1000);
    }

    // CORE LICI-2 SIMULATION
    async function simulateLici2(input, key, isEncrypt) {
        // Validation
        if(!input) {
            outputResult.textContent = "[ERROR: Input cannot be empty]";
            return;
        }

        btnEncrypt.disabled = true;
        btnDecrypt.disabled = true;
        outputResult.textContent = "[PROCESSING...]";
        outputResult.classList.remove('text-success');
        outputResult.classList.add('text-warning');

        // Initial setup
        const totalRounds = 25;
        let pL = generateRandomHex(8);
        let pR = generateRandomHex(8);

        await updateValueBox(valPl, pL);
        await updateValueBox(valPl, pR);

        // Calculate theoretical performance
        let execTime = (Math.random() * 2 + 5).toFixed(2); // 5-7 ms
        let throughput = (Math.random() * 50 + 200).toFixed(2); // 200-250 kbps
        metricTime.textContent = '...';
        metricThroughput.textContent = '...';

        // Rounds execution
        for(let round = 1; round <= totalRounds; round++) {
            // Update UI status
            opStatusText.textContent = `EXECUTING ROUND ${round} OF ${totalRounds}`;
            roundCounter.textContent = `ROUND: ${round} / 25`;
            roundProgressBar.style.width = `${(round / totalRounds) * 100}%`;

            // Step 1: SBOX
            await blinkIcon('step-sbox');
            pL = generateRandomHex(8); // simulate change
            if(round % 2 === 0) pR = generateRandomHex(8);
            await updateValueBox(valPl, pL);

            // Step 2: Rotate
            await blinkIcon('step-rot');
            // Step 3: XOR
            await blinkIcon('step-xor');
            await updateValueBox(valPr, pR);

            // Step 4: Swap
            await blinkIcon('step-swap');
            let temp = pL;
            pL = pR;
            pR = temp;
            await updateValueBox(valPl, pL);
            await updateValueBox(valPr, pR);

            // Faster animation for later rounds to not bore user
            let delay = round < 5 ? 200 : 20; 
            await new Promise(r => setTimeout(r, delay));
        }

        opStatusText.textContent = isEncrypt ? "ENCRYPTION COMPLETE" : "DECRYPTION COMPLETE";
        
        // Final Output Gen
        let finalOut = '';
        let formattedOut = '';
        
        if(isEncrypt) {
            // Apply reversible simulated cipher algorithm
            let encryptedStr = simulatedCipher(input, key);
            finalOut = hexEncode(encryptedStr);
            formattedOut = finalOut.match(/.{1,8}/g)?.join(' ') || finalOut;
        } else {
            // Simulated decrypt
            let cleanInput = input.replace(/\s/g, '');
            // Check if input is valid hex format
            if (/^[0-9A-Fa-f]+$/.test(cleanInput) && cleanInput.length % 2 === 0) {
                let unhexed = hexDecode(cleanInput);
                finalOut = simulatedCipher(unhexed, key);
                
                // Filter out non-printable ASCII characters for safer display if key was wrong
                finalOut = finalOut.replace(/[^\x20-\x7E]/g, '.');
            } else {
                // If it's not valid hex, fallback
                finalOut = "[INVALID CIPHERTEXT FORMAT]";
            }
            formattedOut = finalOut;
        }
        outputResult.innerHTML = `<div><span class="text-secondary small">Result:</span><br>${formattedOut}</div>`;
        outputResult.classList.remove('text-warning');
        outputResult.classList.add('text-success');

        // Update Metrics UI
        metricTime.textContent = execTime;
        metricThroughput.textContent = throughput;

        // Update Charts (Index 0 is AES, 1 is ASCON, 2 is LiCi-2)
        timeChart.data.datasets[0].data[2] = execTime;
        timeChart.update();
        
        throughputChart.data.datasets[0].data[2] = throughput;
        throughputChart.update();

        // Run network animation
        runNetworkAnimation(isEncrypt);

        btnEncrypt.disabled = false;
        btnDecrypt.disabled = false;
    }

    // EVENT LISTENERS
    btnEncrypt.addEventListener('click', () => {
        simulateLici2(inputPlaintext.value, inputKey.value, true);
    });

    btnDecrypt.addEventListener('click', () => {
        simulateLici2(inputPlaintext.value, inputKey.value, false);
    });

    // Tooltips init
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
    const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl))

});
