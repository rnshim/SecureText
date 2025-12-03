// SecureText - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const algoButtons = document.querySelectorAll('.algo-btn');
    const inputText = document.getElementById('input-text');
    const keyInput = document.getElementById('key-input');
    const keyLabel = document.getElementById('key-label');
    const outputText = document.getElementById('output-text');
    const encryptBtn = document.getElementById('encrypt-btn');
    const decryptBtn = document.getElementById('decrypt-btn');
    const compareBtn = document.getElementById('compare-btn');
    const algoDescription = document.getElementById('algo-description');
    const visualization = document.getElementById('visualization');
    
    let currentAlgorithm = 'caesar';
    
    // Algorithm descriptions
    const descriptions = {
        caesar: 'Caesar Cipher: A substitution cipher where each letter is shifted by a fixed number of positions.',
        vigenere: 'Vigenère Cipher: Uses a keyword to apply variable shifts, making frequency analysis harder.',
        aes: 'AES-256: Advanced Encryption Standard with 256-bit key, a modern symmetric block cipher.'
    };
    
    // Key labels
    const keyLabels = {
        caesar: 'Shift Value (0-25)',
        vigenere: 'Keyword (letters only)',
        aes: 'Encryption Key (any text)'
    };
    
    // Key placeholders
    const keyPlaceholders = {
        caesar: '3',
        vigenere: 'SECRET',
        aes: 'mySecretKey123'
    };
    
    // Algorithm selection
    algoButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            algoButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentAlgorithm = this.dataset.algo;
            
            algoDescription.textContent = descriptions[currentAlgorithm];
            keyLabel.textContent = keyLabels[currentAlgorithm];
            keyInput.placeholder = keyPlaceholders[currentAlgorithm];
        });
    });
    
    // Encrypt button
    encryptBtn.addEventListener('click', async function() {
        const plaintext = inputText.value;
        if (!plaintext) {
            alert('Please enter text to encrypt');
            return;
        }
        
        try {
            const response = await fetch('/encrypt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    plaintext: plaintext,
                    algorithm: currentAlgorithm,
                    key: keyInput.value
                })
            });
            
            const data = await response.json();
            
            if (data.error) {
                alert('Error: ' + data.error);
                return;
            }
            
            outputText.value = data.ciphertext;
            updateStats(data);
            updateVisualization(plaintext, data.ciphertext, 'encrypt');
            
        } catch (error) {
            alert('Error: ' + error.message);
        }
    });
    
    // Decrypt button
    decryptBtn.addEventListener('click', async function() {
        const ciphertext = inputText.value;
        if (!ciphertext) {
            alert('Please enter text to decrypt');
            return;
        }
        
        try {
            const response = await fetch('/decrypt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ciphertext: ciphertext,
                    algorithm: currentAlgorithm,
                    key: keyInput.value
                })
            });
            
            const data = await response.json();
            
            if (data.error) {
                alert('Error: ' + data.error);
                return;
            }
            
            outputText.value = data.plaintext;
            document.getElementById('stat-algo').textContent = data.algorithm.toUpperCase();
            document.getElementById('stat-time').textContent = data.execution_time;
            
            updateVisualization(ciphertext, data.plaintext, 'decrypt');
            
        } catch (error) {
            alert('Error: ' + error.message);
        }
    });
    
    // Compare button
    compareBtn.addEventListener('click', async function() {
        const plaintext = inputText.value;
        if (!plaintext) {
            alert('Please enter text to compare');
            return;
        }
        
        try {
            const response = await fetch('/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ plaintext: plaintext })
            });
            
            const data = await response.json();
            
            if (data.error) {
                alert('Error: ' + data.error);
                return;
            }
            
            updateComparisonTable(data.results);
            
        } catch (error) {
            alert('Error: ' + error.message);
        }
    });
    
    // Update statistics display
    function updateStats(data) {
        document.getElementById('stat-algo').textContent = data.algorithm.toUpperCase();
        document.getElementById('stat-key').textContent = data.key_info;
        document.getElementById('stat-security').textContent = data.security_level;
        document.getElementById('stat-keyspace').textContent = data.key_space;
        document.getElementById('stat-time').textContent = data.execution_time;
    }
    
    // Update visualization
    function updateVisualization(input, output, operation) {
        const maxLength = 50;
        const displayInput = input.length > maxLength ? input.substring(0, maxLength) + '...' : input;
        const displayOutput = output.length > maxLength ? output.substring(0, maxLength) + '...' : output;
        
        let vizHTML = '';
        
        if (currentAlgorithm === 'caesar') {
            const shift = keyInput.value || '3';
            vizHTML = `
                <div class="viz-step">
                    <strong>Step 1:</strong> Input Text<br>
                    <code>${escapeHtml(displayInput)}</code>
                </div>
                <div class="viz-arrow">↓</div>
                <div class="viz-step">
                    <strong>Step 2:</strong> ${operation === 'encrypt' ? 'Shift each letter by ' + shift + ' positions' : 'Reverse shift each letter by ' + shift + ' positions'}<br>
                    <small>A→${String.fromCharCode(65 + (parseInt(shift) % 26))}, B→${String.fromCharCode(65 + ((1 + parseInt(shift)) % 26))}, C→${String.fromCharCode(65 + ((2 + parseInt(shift)) % 26))}...</small>
                </div>
                <div class="viz-arrow">↓</div>
                <div class="viz-step">
                    <strong>Step 3:</strong> Output<br>
                    <code>${escapeHtml(displayOutput)}</code>
                </div>
            `;
        } else if (currentAlgorithm === 'vigenere') {
            const keyword = keyInput.value || 'KEY';
            vizHTML = `
                <div class="viz-step">
                    <strong>Step 1:</strong> Input Text<br>
                    <code>${escapeHtml(displayInput)}</code>
                </div>
                <div class="viz-arrow">↓</div>
                <div class="viz-step">
                    <strong>Step 2:</strong> Apply keyword "${keyword.toUpperCase()}"<br>
                    <small>Each letter of the keyword determines the shift for the corresponding plaintext letter</small>
                </div>
                <div class="viz-arrow">↓</div>
                <div class="viz-step">
                    <strong>Step 3:</strong> Output<br>
                    <code>${escapeHtml(displayOutput)}</code>
                </div>
            `;
        } else if (currentAlgorithm === 'aes') {
            vizHTML = `
                <div class="viz-step">
                    <strong>Step 1:</strong> Input Text<br>
                    <code>${escapeHtml(displayInput)}</code>
                </div>
                <div class="viz-arrow">↓</div>
                <div class="viz-step">
                    <strong>Step 2:</strong> AES-256 ${operation === 'encrypt' ? 'Encryption' : 'Decryption'}<br>
                    <small>14 rounds of: SubBytes → ShiftRows → MixColumns → AddRoundKey</small>
                </div>
                <div class="viz-arrow">↓</div>
                <div class="viz-step">
                    <strong>Step 3:</strong> ${operation === 'encrypt' ? 'Base64 Encoded Output' : 'Decrypted Plaintext'}<br>
                    <code>${escapeHtml(displayOutput)}</code>
                </div>
            `;
        }
        
        visualization.innerHTML = vizHTML;
    }
    
    // Update comparison table
    function updateComparisonTable(results) {
        const tbody = document.getElementById('comparison-body');
        let html = '';
        
        results.forEach(result => {
            const cipherPreview = result.ciphertext.length > 30 
                ? result.ciphertext.substring(0, 30) + '...' 
                : result.ciphertext;
            
            html += `
                <tr>
                    <td><strong>${result.algorithm}</strong></td>
                    <td><code>${escapeHtml(cipherPreview)}</code></td>
                    <td>${result.time}</td>
                    <td>${result.key_size}</td>
                    <td>${result.security}</td>
                    <td>${result.vulnerability}</td>
                </tr>
            `;
        });
        
        tbody.innerHTML = html;
    }
    
    // Escape HTML for safe display
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});



