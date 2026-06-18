console.log("DEBUG: APP START");

// --- LOGIN SYSTEM LOGIC ---
window.attemptLogin = function () {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;
    const errorMsg = document.getElementById('login-error');
    const screen = document.getElementById('login-screen');

    // Default Credentials
    const VALID_USER = "admin";
    const VALID_PASS = "1234";

    if (user === VALID_USER && pass === VALID_PASS) {
        // Success
        if (screen) {
            screen.style.opacity = '0';
            setTimeout(() => {
                screen.style.display = 'none';
            }, 500);
        }
    } else {
        // Failure
        if (errorMsg) {
            errorMsg.textContent = "Usuario o contraseña incorrectos";
            // Shake effect
            const inputGroup = document.querySelector('#login-screen > div:nth-child(2)');
            if (inputGroup) {
                inputGroup.style.transform = "translateX(5px)";
                setTimeout(() => inputGroup.style.transform = "translateX(-5px)", 50);
                setTimeout(() => inputGroup.style.transform = "translateX(5px)", 100);
                setTimeout(() => inputGroup.style.transform = "translateX(0)", 150);
            }
        }
    }
};

// Allow Enter key to submit
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const screen = document.getElementById('login-screen');
        if (screen && screen.style.display !== 'none') {
            window.attemptLogin();
        }
    }
});

// --- IMAGE COMPRESSION UTILITY ---
window.resizeImage = function (file, maxSize, callback) {
    if (!file || !file.type.match(/image.*/)) {
        return callback(null);
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxSize) {
                    height *= maxSize / width;
                    width = maxSize;
                }
            } else {
                if (height > maxSize) {
                    width *= maxSize / height;
                    height = maxSize;
                }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Output as JPEG with 0.7 quality to save massive space
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            callback(dataUrl);
        };
        img.src = e.target.result;
    };
    reader.onerror = function () {
        console.error("Error al leer la imagen para compresión.");
        callback(null);
    };
    reader.readAsDataURL(file);
};
// --- PREVIEW FUNCTION (GLOBAL) ---
window.previewClientHorsePhoto = function (input) {
    if (input.files && input.files[0]) {
        const file = input.files[0];

        window.resizeImage(file, 800, function (dataUrl) {
            if (!dataUrl) {
                alert("Error al procesar y comprimir la imagen.");
                return;
            }

            const img = document.getElementById('ch-preview-img');
            const placeholder = document.getElementById('ch-preview-placeholder');

            if (img && placeholder) {
                img.src = dataUrl;

                // Remove 'hidden' class and force display
                img.classList.remove('hidden');
                img.style.display = 'block';

                // Hide placeholder
                placeholder.style.display = 'none';
            } else {
                console.error("Error: Preview elements not found.");
            }
        });
    }
};



document.addEventListener('DOMContentLoaded', () => {
    console.log("Calculadora Script v3 Loaded (Robust Modal)");

    const slider = document.getElementById('horse-slider');
    const countDisplay = document.getElementById('horse-count-display');
    const totalPriceDisplay = document.getElementById('total-price');
    const featuresList = document.getElementById('features-list');

    // --- APP SERVICE MANAGER ---
    const DEFAULT_CONFIG = {
        packages: {
            'pesebrera_basic': { name: 'BASICO P', price: 1100000, type: 'pesebrera', features: ['Heno a voluntad', 'Concentrado dosificado', 'Sal mineralizada', 'Agua potable', 'Acicalamiento diario', 'Limpieza pesebrera', 'Cama viruta', 'Libertad'] },
            'pesebrera_premium': { name: 'PREMIUM P', price: 1570000, type: 'pesebrera', features: ['Heno a voluntad', 'Concentrado dosificado', 'Sal mineralizada', 'Agua potable', 'Acicalamiento diario', 'Limpieza pesebrera', 'Cama viruta', 'Libertad', 'Entrenamiento', 'Herrada'] },
            'pesebrera_doma': { name: 'PREMIUM DOMA', price: 1385000, type: 'pesebrera', features: ['Heno a voluntad', 'Concentrado dosificado', 'Sal mineralizada', 'Agua potable', 'Acicalamiento diario', 'Limpieza pesebrera', 'Cama viruta', 'Libertad', 'Doma', '(No incluye herrada, ni aplomada)'] },
            'libertad_basic': { name: 'BASICO L', price: 530000, type: 'libertad', features: ['Buen potrero', 'Agua', 'Sal mineralizada', '1kg concentrado'] },
            'libertad_premium': { name: 'PREMIUM L', price: 575000, type: 'libertad', features: ['Buen potrero', 'Agua', 'Sal mineralizada', '1kg concentrado', 'Pasto potrero', 'Aplomada'] }
        },
        extras: {
            'entrenamiento': { name: 'Entrenamiento', price: 350000 },
            'herrada': { name: 'Herrada', price: 150000 },
            'plomada': { name: 'Plomada', price: 80000 },
            'doma': { name: 'Doma', price: 285000 }
        }
    };

    window.APP_SERVICE_MANAGER = {
        config: null,
        init() {
            const stored = localStorage.getItem('app_services_config');
            if (stored) {
                try {
                    this.config = JSON.parse(stored);
                } catch (e) {
                    this.config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
                }
            } else {
                this.config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
                this.save();
            }
            this.syncGlobals();
        },
        save() {
            localStorage.setItem('app_services_config', JSON.stringify(this.config));
            this.syncGlobals();
        },
        syncGlobals() {
            window.PACKAGES = this.config.packages;
            window.EXTRAS = {};
            for (let k in this.config.extras) {
                window.EXTRAS[k] = this.config.extras[k].price;
            }

            window.SERVICE_PRICES = {};
            for (let k in this.config.packages) {
                window.SERVICE_PRICES[k] = this.config.packages[k].price;
            }

            window.EXTRAS_COSTS = {};
            for (let k in this.config.extras) {
                window.EXTRAS_COSTS[k] = this.config.extras[k].price;
            }

            // Re-render Quote View if functions exist
            if (window.renderPlansAndExtras) window.renderPlansAndExtras();
        }
    };

    APP_SERVICE_MANAGER.init();

    window.calculateClientTotal = (client) => {
        if (!client.horses || client.horses.length === 0) return 0;
        let total = 0;
        client.horses.forEach(h => {
            // Base Service Cost
            total += window.SERVICE_PRICES[h.serviceType] || 0;
            // Extras Cost
            if (h.extras && Array.isArray(h.extras)) {
                h.extras.forEach(extra => {
                    total += window.EXTRAS_COSTS[extra] || 0;
                });
            }
        });
        return total;
    };

    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    function getSelectedPlan() {
        const selected = document.querySelector('input[name="plan"]:checked');
        return selected ? selected.value : 'pesebrera_basic';
    }

    function getSelectedExtrasCost() {
        let totalExtras = 0;
        document.querySelectorAll('input[name="extra"]:checked').forEach(checkbox => {
            totalExtras += EXTRAS[checkbox.value] || 0;
        });
        return totalExtras;
    }

    window.updateCalculator = function updateCalculator() {
        if (!slider) return;
        const count = parseInt(slider.value);
        const planKey = getSelectedPlan();
        const planData = PACKAGES[planKey];
        const extrasCost = getSelectedExtrasCost();

        const total = (planData.price + extrasCost) * count;

        // Update Displays
        if (countDisplay) countDisplay.textContent = count;
        if (totalPriceDisplay) {
            const formattedTotal = new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: 'COP',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(total);
            totalPriceDisplay.textContent = formattedTotal;
        }

        // Update Features List
        if (featuresList) {
            featuresList.innerHTML = '';
            planData.features.forEach(feature => {
                const li = document.createElement('li');
                li.textContent = feature;
                featuresList.appendChild(li);
            });
        }
    }

    // --- CART LOGIC ---
    let cart = [];

    const addToQuoteBtn = document.getElementById('add-to-quote-btn');
    const horseQtyInput = document.getElementById('horse-qty-input');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartGrandTotalDisplay = document.getElementById('cart-grand-total');

    function addToCart() {
        const qty = parseInt(horseQtyInput.value) || 1;
        const planKey = getSelectedPlan();
        const planData = PACKAGES[planKey];

        // Get Extras
        const selectedExtras = [];
        let extrasCostPerHorse = 0;
        document.querySelectorAll('input[name="extra"]:checked').forEach(checkbox => {
            selectedExtras.push({
                name: checkbox.parentElement.querySelector('.extra-name').textContent,
                key: checkbox.value,
                price: EXTRAS[checkbox.value] || 0
            });
            extrasCostPerHorse += EXTRAS[checkbox.value] || 0;
        });

        // Calculate Subtotal for this Group
        const unitPrice = planData.price + extrasCostPerHorse;
        const subtotal = unitPrice * qty;

        // Create Item Object
        const item = {
            id: Date.now(), // timestamp ID
            planKey: planKey,
            planName: document.querySelector(`input[value="${planKey}"]`).closest('.plan-card').querySelector('.plan-name').textContent,
            extras: selectedExtras,
            qty: qty,
            subtotal: subtotal
        };

        cart.push(item);
        renderCart();

        horseQtyInput.value = 1;
        const quoteSection = document.querySelector('.quote-summary-section');
        if (quoteSection) quoteSection.scrollIntoView({ behavior: 'smooth' });
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        renderCart();
    }

    function renderCart() {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';
        let grandTotal = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <tr class="empty-cart-msg">
                    <td colspan="4" style="text-align:center; padding: 20px; color: #FFF;">
                        No hay ítems en la cotización. <br> Configure un plan y haga clic en "Agregar".
                    </td>
                </tr>`;
            if (cartGrandTotalDisplay) cartGrandTotalDisplay.textContent = formatCurrency(0);
            return;
        }

        cart.forEach(item => {
            grandTotal += item.subtotal;

            const tr = document.createElement('tr');
            const extrasStr = item.extras.length > 0
                ? `<small>+ ${item.extras.map(e => e.name).join(', ')}</small>`
                : '';

            tr.innerHTML = `
                <td><strong>${item.qty}</strong></td>
                <td class="cart-item-desc">
                    ${item.planName}
                    ${extrasStr}
                </td>
                <td>${formatCurrency(item.subtotal)}</td>
                <td>
                    <button class="delete-btn" onclick="removeItem(${item.id})">&times;</button>
                </td>
            `;
            cartItemsContainer.appendChild(tr);
        });

        if (cartGrandTotalDisplay) cartGrandTotalDisplay.textContent = formatCurrency(grandTotal);
    }

    window.removeItem = removeFromCart;
    if (addToQuoteBtn) addToQuoteBtn.addEventListener('click', addToCart);

    // --- Tab Switching Logic ---
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            button.classList.add('active');
            const target = document.getElementById(`tab-${tabId}`);
            if (target) target.classList.add('active');
        });
    });

    // --- Advanced Insumos Calculator Logic ---
    function initInsumosCalculator() {
        const inputs = document.querySelectorAll('#tab-insumos input');
        inputs.forEach(input => {
            input.addEventListener('input', calculateAdvancedInsumos);
        });
        calculateAdvancedInsumos();
    }

    function calculateAdvancedInsumos() {
        function getVal(id) { return parseFloat(document.getElementById(id)?.value) || 0; }
        function setVal(id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = formatCurrency(val);
        }
        function setQty(id, val, decimals = 2) {
            const el = document.getElementById(id);
            if (el) el.textContent = val.toFixed(decimals);
        }

        const pCount = getVal('p-count');
        const pConcBultosUnit = (getVal('p-conc-consumo') * 30) / getVal('p-conc-peso');
        const pConcCostoUnit = pConcBultosUnit * getVal('p-conc-precio');
        setVal('p-conc-costo', pConcCostoUnit * pCount);
        setQty('p-conc-qty', pConcBultosUnit * pCount);

        const pSalKgMes = (getVal('p-sal-consumo') * 30) / 1000;
        const pSalBloquesUnit = pSalKgMes / getVal('p-sal-peso');
        const pSalCostoUnit = pSalBloquesUnit * getVal('p-sal-precio');
        setVal('p-sal-costo', pSalCostoUnit * pCount);
        setQty('p-sal-qty', pSalBloquesUnit * pCount);
        // New: Display Monthly Total
        const pSalMensualg = getVal('p-sal-consumo') * 30;
        const pSalMensualDisplay = document.getElementById('p-sal-mensual-display');
        if (pSalMensualDisplay) pSalMensualDisplay.textContent = pSalMensualg >= 1000 ? (pSalMensualg / 1000).toFixed(2) + ' kg' : pSalMensualg.toFixed(0) + ' g';

        const pHenoPacasUnit = getVal('p-heno-consumo') * 30;
        const pHenoCostoUnit = pHenoPacasUnit * getVal('p-heno-precio');
        setVal('p-heno-costo', pHenoCostoUnit * pCount);
        setQty('p-heno-qty', pHenoPacasUnit * pCount, 1);

        const pAguaLitrosUnit = getVal('p-agua-consumo') * 30;
        const pAguaCostoUnit = pAguaLitrosUnit * getVal('p-agua-precio');
        setVal('p-agua-costo', pAguaCostoUnit * pCount);
        setQty('p-agua-qty', pAguaLitrosUnit * pCount, 0);

        const pVirutaBultosUnit = getVal('p-viruta-consumo');
        const pVirutaCostoUnit = pVirutaBultosUnit * getVal('p-viruta-precio');
        setVal('p-viruta-costo', pVirutaCostoUnit * pCount);
        setQty('p-viruta-qty', pVirutaBultosUnit * pCount, 0);

        const totalPesebrera = (pConcCostoUnit + pSalCostoUnit + pHenoCostoUnit + pAguaCostoUnit + pVirutaCostoUnit) * pCount;
        setVal('total-pesebrera', totalPesebrera);


        const lCount = getVal('l-count');
        const lConcBultosUnit = (getVal('l-conc-consumo') * 30) / getVal('l-conc-peso');
        const lConcCostoUnit = lConcBultosUnit * getVal('l-conc-precio');
        setVal('l-conc-costo', lConcCostoUnit * lCount);
        setQty('l-conc-qty', lConcBultosUnit * lCount);

        const lSalKgMes = (getVal('l-sal-consumo') * 30) / 1000;
        const lSalBloquesUnit = lSalKgMes / getVal('l-sal-peso');
        const lSalCostoUnit = lSalBloquesUnit * getVal('l-sal-precio');
        setVal('l-sal-costo', lSalCostoUnit * lCount);
        setQty('l-sal-qty', lSalBloquesUnit * lCount);
        // New: Display Monthly Total
        const lSalMensualg = getVal('l-sal-consumo') * 30;
        const lSalMensualDisplay = document.getElementById('l-sal-mensual-display');
        if (lSalMensualDisplay) lSalMensualDisplay.textContent = lSalMensualg >= 1000 ? (lSalMensualg / 1000).toFixed(2) + ' kg' : lSalMensualg.toFixed(0) + ' g';

        const lAguaLitrosUnit = getVal('l-agua-consumo') * 30;
        const lAguaCostoUnit = lAguaLitrosUnit * getVal('l-agua-precio');
        setVal('l-agua-costo', lAguaCostoUnit * lCount);
        setQty('l-agua-qty', lAguaLitrosUnit * lCount, 0);

        const totalLibertad = (lConcCostoUnit + lSalCostoUnit + lAguaCostoUnit) * lCount;
        setVal('total-libertad', totalLibertad);

        const totalInsumos = totalPesebrera + totalLibertad;
        setVal('gran-total-insumos', totalInsumos);

        // SYNC TO ADMIN TAB
        const adminDisplay = document.getElementById('adm-total-insumos-display');
        if (adminDisplay) {
            const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
            adminDisplay.value = fmt.format(totalInsumos);
        }

        // Update Grand Total (Insumos + Admin)
        updateGrandTotalOperational(totalInsumos);
    }
    // Expose globally for inline calls
    window.calculateAdvancedInsumos = calculateAdvancedInsumos;

    // --- New: Admin Expenses Logic ---
    window.switchSubTab = (tabName) => {
        // Toggle Content
        const insumosContent = document.getElementById('subtab-insumos-content');
        const adminContent = document.getElementById('subtab-admin-content');
        if (insumosContent) insumosContent.style.display = tabName === 'insumos' ? 'block' : 'none';
        if (adminContent) adminContent.style.display = tabName === 'admin' ? 'block' : 'none';

        // Toggle Buttons
        const btnInsumos = document.getElementById('btn-subtab-insumos');
        const btnAdmin = document.getElementById('btn-subtab-admin');

        if (btnInsumos) {
            btnInsumos.style.background = tabName === 'insumos' ? '#D4AF37' : 'transparent';
            btnInsumos.style.color = tabName === 'insumos' ? '#111' : '#aaa';
            btnInsumos.style.borderColor = tabName === 'insumos' ? '#D4AF37' : '#555';
        }
        if (btnAdmin) {
            btnAdmin.style.background = tabName === 'admin' ? '#D4AF37' : 'transparent';
            btnAdmin.style.color = tabName === 'admin' ? '#111' : '#aaa';
            btnAdmin.style.borderColor = tabName === 'admin' ? '#D4AF37' : '#555';
        }
    };

    window.calculateAdminExpenses = () => {
        const ids = [
            'adm-arriendo', 'adm-impuestos', 'adm-mantenimiento',
            'adm-luz', 'adm-agua', 'adm-gas', 'adm-internet',
            'adm-celular', 'adm-publicidad',
            'adm-admin-salary', 'adm-security-salary', 'adm-services-salary',
            'adm-emp1-salary', 'adm-emp2-salary', 'adm-emp3-salary', // New
            'adm-loan', 'adm-insurance', 'adm-others'
        ];

        // IDs that only need to be SAVED (Text fields)
        const textIds = [
            'adm-emp1-role', 'adm-emp1-name',
            'adm-emp2-role', 'adm-emp2-name',
            'adm-emp3-role', 'adm-emp3-name'
        ];

        let totalAdmin = 0;
        const data = {};

        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const val = parseFloat(el.value) || 0;
                totalAdmin += val;
                data[id] = val;
            }
        });

        // Save Text Fields
        textIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                data[id] = el.value;
            }
        });

        // Save Data
        localStorage.setItem('operational_admin_data', JSON.stringify(data));

        // Update UI
        const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
        const totalEl = document.getElementById('total-admin-expenses');
        if (totalEl) totalEl.textContent = fmt.format(totalAdmin);

        // Update Grand Total
        updateGrandTotalOperational(null, totalAdmin);
    };

    function updateGrandTotalOperational(inputInsumos = null, inputAdmin = null) {
        // Get Insumos (if not passed, parse from DOM or Recalculate?)
        // To avoid circular dependency, we try to parse the displayed value if input is null
        let insumos = inputInsumos;
        if (insumos === null) {
            // This is tricky because the display is formatted. 
            // Ideally we store the raw value. 
            // Quick fix: Run the logic inside calculateAdvancedInsumos to get the raw value? 
            // Or just store it in a global var.
            // Let's assume this function is mainly called by calculateAdvancedInsumos.
            // If called by Admin, we might miss Insumos if not stored.
            // Let's store Insumos total in a data attribute.
            const display = document.getElementById('gran-total-insumos');
            if (display) {
                // Try to parse currency... risky. 
                // Let's just create a global var for it? No, let's use localStorage or data attribute.
                insumos = parseFloat(display.getAttribute('data-raw-value')) || 0;
            } else {
                insumos = 0;
            }
        } else {
            // Update the data attribute for future use
            const display = document.getElementById('gran-total-insumos');
            if (display) display.setAttribute('data-raw-value', insumos);
        }

        let admin = inputAdmin;
        if (admin === null) {
            const ids = [
                'adm-arriendo', 'adm-impuestos', 'adm-mantenimiento',
                'adm-luz', 'adm-agua', 'adm-gas', 'adm-internet',
                'adm-celular', 'adm-publicidad',
                'adm-admin-salary', 'adm-security-salary', 'adm-services-salary',
                'adm-emp1-salary', 'adm-emp2-salary', 'adm-emp3-salary', // New salaries
                'adm-loan', 'adm-insurance', 'adm-others'
            ];
            admin = 0;
            ids.forEach(id => {
                const el = document.getElementById(id);
                if (el) admin += (parseFloat(el.value) || 0);
            });
        }

        const grandTotal = (insumos || 0) + (admin || 0);
        const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
        const grandTotalEl = document.getElementById('grand-total-operational');
        if (grandTotalEl) grandTotalEl.textContent = fmt.format(grandTotal);

        // Update Financial Balance
        updateFinancialBalance(grandTotal);
    }

    // --- New: Financial Balance Logic ---
    window.calculateTotalIncome = () => {
        let totalIncome = 0;
        if (ClientManager && ClientManager.clients) {
            ClientManager.clients.forEach(client => {
                if (client.horses) {
                    client.horses.forEach(h => {
                        // Base Service Cost - Checking for plan properties
                        // The horse object structure from 'manageClientHorses' or wherever they are saved needs to be consistent.
                        // Looking at 'addToCart' logic, it seems we might need to check how horses are saved in 'manageClientHorses'.
                        // Assuming the saved horse object has 'plan' property which stores the key like 'pesebrera_basic'.
                        const planKey = h.plan || h.serviceType;
                        totalIncome += window.SERVICE_PRICES[planKey] || 0;

                        // Extras Cost
                        if (h.extras && Array.isArray(h.extras)) {
                            h.extras.forEach(extra => {
                                totalIncome += window.EXTRAS_COSTS[extra] || 0;
                            });
                        }
                    });
                }
            });
        }
        return totalIncome;
    };

    window.updateFinancialBalance = (totalExpenses) => {
        const totalIncome = window.calculateTotalIncome();
        const netBalance = totalIncome - totalExpenses;

        const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 });

        const incomeEl = document.getElementById('total-income-display');
        const balanceEl = document.getElementById('net-balance-display');

        if (incomeEl) incomeEl.textContent = fmt.format(totalIncome);

        if (balanceEl) {
            console.log("DEBUG: Checkpoint 500");
            balanceEl.textContent = fmt.format(netBalance);
            // Color coding for balance
            if (netBalance >= 0) {
                balanceEl.style.color = '#D4AF37'; // Gold
            } else {
                balanceEl.style.color = '#ef5350'; // Red
            }
        }
    };

    function loadAdminExpenses() {
        const stored = localStorage.getItem('operational_admin_data');
        if (stored) {
            const data = JSON.parse(stored);
            for (const [id, val] of Object.entries(data)) {
                const el = document.getElementById(id);
                if (el) el.value = val;
            }
            calculateAdminExpenses(); // Recalculate totals
        }
    }



    // --- Modal Logic (Consolidated) ---
    // Moved to window.showModal / window.closeModal definitions below
    const modal = document.getElementById('validation-modal');
    const modalMessage = document.getElementById('modal-message');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalOkBtn = document.getElementById('modal-ok-btn');
    let currentFocusId = null;

    if (closeModalBtn) closeModalBtn.addEventListener('click', () => window.closeModal());
    if (modalOkBtn) modalOkBtn.addEventListener('click', () => window.closeModal());
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) window.closeModal();
        });
    }

    // --- RE-ADDED MISSING MODAL FUNCTIONS ---
    window.showModal = (msg, focusId = null) => {
        if (modal) {
            if (modalMessage) modalMessage.textContent = msg;
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
            currentFocusId = focusId;
        } else {
            alert(msg); // Fallback
        }
    };

    window.closeModal = () => {
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
            if (currentFocusId) {
                const el = document.getElementById(currentFocusId);
                if (el) el.focus();
                currentFocusId = null;
            }
        }
    };

    // --- NIVAS LEGADO EQUINO MODULE (Horse Management) ---
    const horsePhotoInput = document.getElementById('horse-photo');
    const photoPreview = document.getElementById('photo-preview');
    const previewImg = document.getElementById('preview-img');
    const previewText = photoPreview ? photoPreview.querySelector('span') : null;

    if (photoPreview) {
        photoPreview.addEventListener('click', () => {
            horsePhotoInput.click();
        });
    }

    if (horsePhotoInput) {
        horsePhotoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                window.resizeImage(file, 800, function (dataUrl) {
                    if (dataUrl) {
                        previewImg.src = dataUrl;
                        previewImg.classList.remove('hidden');
                        if (previewText) previewText.classList.add('hidden');
                    }
                });
            }
        });
    }

    const birthInput = document.getElementById('horse-birth');
    const ageInput = document.getElementById('horse-age');

    const calculateAge = () => {
        try {
            if (!birthInput || !birthInput.value) {
                if (ageInput) ageInput.value = '';
                return;
            }
            const parts = birthInput.value.split('-');
            if (parts.length !== 3) return;

            const birthYear = parseInt(parts[0], 10);
            const birthMonth = parseInt(parts[1], 10) - 1;
            const birthDay = parseInt(parts[2], 10);

            const today = new Date();
            let years = today.getFullYear() - birthYear;
            let months = today.getMonth() - birthMonth;
            if (today.getDate() < birthDay) months--;
            if (months < 0) { years--; months += 12; }

            if (ageInput) ageInput.value = `${years} Años, ${months} Meses`;
        } catch (error) { console.error("Error calculando edad:", error); }
    };

    if (birthInput) {
        birthInput.addEventListener('change', calculateAge);
        birthInput.addEventListener('input', calculateAge);
    }

    const btnSaveHorse = document.getElementById('btn-save-horse');
    const horsesGrid = document.getElementById('horses-grid');

    function getHorses() { return JSON.parse(localStorage.getItem('my_horses') || '[]'); }
    function saveHorses(horses) { localStorage.setItem('my_horses', JSON.stringify(horses)); }

    function renderHorses() {
        if (!horsesGrid) return;
        const horses = getHorses();
        horsesGrid.innerHTML = '';
        if (horses.length === 0) {
            horsesGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #888;">No hay ejemplares registrados aún.</p>';
            return;
        }
        horses.forEach(horse => {
            const card = document.createElement('div');
            card.className = 'horse-card';
            const imgTag = horse.photo ? `<img src="${horse.photo}" alt="${horse.name}">` : `<div style="width:100%;height:100%;background:#eee;color:#aaa;display:flex;justify-content:center;align-items:center;">Sin Foto</div>`;
            card.innerHTML = `
                <div class="card-image">${imgTag}<div class="card-badge">${horse.paso}</div></div>
                <div class="card-details">
                    <span class="reg-number">${horse.reg}</span>
                    <h4>${horse.name}</h4>
                    <div class="detail-row"><span>Edad:</span> <span>${horse.age}</span></div>
                    <div class="detail-row"><span>Color:</span> <span>${horse.color}</span></div>
                    <div class="detail-row"><span>Sexo:</span> <span>${horse.sex}</span></div>
                    <div class="detail-row"><span>Ubicación:</span> <span>${horse.location}</span></div>
                </div>
                <div class="card-actions" style="display: flex; gap: 10px;">
                    <button class="action-btn" onclick="openZootecnicModal(${horse.id})" style="flex: 1; background: #4fc3f7; color: #111; font-weight: bold; border-radius: 4px; padding: 8px;"><i class="fa-solid fa-stethoscope"></i> C. Zootécnico</button>
                    <button class="delete-horse-btn" onclick="deleteHorse(${horse.id})" style="flex: 1;">Eliminar</button>
                </div>`;
            horsesGrid.appendChild(card);
        });
    }

    if (btnSaveHorse) {
        btnSaveHorse.addEventListener('click', () => {
            const name = document.getElementById('horse-name').value;
            if (!name) { showModal('El nombre del ejemplar es obligatorio.', 'horse-name'); return; }
            const newHorse = {
                id: Date.now(),
                name: name,
                reg: document.getElementById('horse-reg').value,
                birth: document.getElementById('horse-birth').value,
                age: document.getElementById('horse-age').value,
                breeder: document.getElementById('horse-breeder').value,
                paso: document.getElementById('horse-paso').value,
                location: document.getElementById('horse-location').value,
                sex: document.getElementById('horse-sex').value,
                color: document.getElementById('horse-color').value,
                father: document.getElementById('horse-father').value,
                mother: document.getElementById('horse-mother').value,
                photo: previewImg.src !== '' && !previewImg.classList.contains('hidden') ? previewImg.src : null
            };
            const horses = getHorses();
            horses.push(newHorse);
            saveHorses(horses);
            document.querySelectorAll('.horse-form-card input, .horse-form-card select').forEach(i => { if (i.id !== 'horse-breeder') i.value = ''; });
            previewImg.src = '';
            previewImg.classList.add('hidden');
            if (previewText) previewText.classList.remove('hidden');
            showModal('¡Ejemplar guardado exitosamente!');
            renderHorses();
        });
    }

    // --- ZOOTECNIC CONTROL LOGIC ---
    window.openZootecnicModal = function (id) {
        const horses = JSON.parse(localStorage.getItem('my_horses') || '[]');
        const horse = horses.find(h => h.id == id);
        if (!horse) {
            console.error("Caballo no encontrado con ID:", id);
            return;
        }

        // Set Header
        document.getElementById('z-horse-name-display').textContent = `Control Zootécnico de: ${horse.name}`;
        document.getElementById('z-horse-id').value = id;

        // Populate fields if they exist
        const z = horse.zootecnic || {};
        document.getElementById('z-fecha-nac').value = z.fecha_nac || '';
        document.getElementById('z-hora-nac').value = z.hora_nac || '';
        document.getElementById('z-fc').value = z.fc || '';
        document.getElementById('z-fr').value = z.fr || '';
        document.getElementById('z-temp').value = z.temp || '';
        document.getElementById('z-peso').value = z.peso || '';
        document.getElementById('z-alzada').value = z.alzada || '';
        document.getElementById('z-ombligo').value = z.ombligo || '';
        document.getElementById('z-placenta').value = z.placenta || '';
        document.getElementById('z-peso-placenta').value = z.peso_placenta || '';
        document.getElementById('z-info-extra').value = z.info_extra || '';

        // Show Modal
        const modal = document.getElementById('zootecnico-modal');
        if (modal) {
            modal.style.display = 'flex';
            modal.style.visibility = 'visible';
            modal.style.opacity = '1';
            modal.style.pointerEvents = 'auto';
            modal.classList.remove('hidden');
        }
    };

    window.closeZootecnicModal = function () {
        const modal = document.getElementById('zootecnico-modal');
        if (modal) {
            modal.style.display = 'none';
            modal.style.visibility = '';
            modal.style.opacity = '';
            modal.style.pointerEvents = '';
            modal.classList.add('hidden');
        }
    };

    window.saveZootecnicData = function () {
        const id = parseInt(document.getElementById('z-horse-id').value);
        if (!id) return;

        let horses = JSON.parse(localStorage.getItem('my_horses') || '[]');
        const index = horses.findIndex(h => h.id == id);
        if (index === -1) return;

        // Harvest data
        const zData = {
            fecha_nac: document.getElementById('z-fecha-nac').value,
            hora_nac: document.getElementById('z-hora-nac').value,
            fc: document.getElementById('z-fc').value,
            fr: document.getElementById('z-fr').value,
            temp: document.getElementById('z-temp').value,
            peso: document.getElementById('z-peso').value,
            alzada: document.getElementById('z-alzada').value,
            ombligo: document.getElementById('z-ombligo').value,
            placenta: document.getElementById('z-placenta').value,
            peso_placenta: document.getElementById('z-peso-placenta').value,
            info_extra: document.getElementById('z-info-extra').value,
        };

        horses[index].zootecnic = zData;
        localStorage.setItem('my_horses', JSON.stringify(horses));

        if (typeof window.renderHorsesInline === 'function') {
            window.renderHorsesInline();
        } else {
            renderHorses();
        }

        closeZootecnicModal();
        showModal('¡Información Zootécnica Guardada!');
    };

    window.deleteHorse = function (id) {
        if (confirm('¿Está seguro de eliminar este ejemplar?')) {
            let horses = JSON.parse(localStorage.getItem('my_horses') || '[]');
            horses = horses.filter(h => h.id != id);
            localStorage.setItem('my_horses', JSON.stringify(horses));
            if (typeof window.renderHorsesInline === 'function') {
                window.renderHorsesInline();
            } else {
                renderHorses();
            }
        }
    };

    // --- CLIENT MANAGER Logic ---
    const ClientManager = {
        key: 'app_clients',
        clients: [],

        init() {
            try {
                const stored = localStorage.getItem(this.key);
                if (stored) this.clients = JSON.parse(stored);
                this.renderList();
                this.updateSuggestions();
            } catch (e) {
                console.error("Error initializing clients:", e);
                // showModal("Error al cargar base de datos. Se ha reiniciado."); // Optional
            }
        },

        save() {
            try {
                localStorage.setItem(this.key, JSON.stringify(this.clients));
                this.renderList();
                this.updateSuggestions();
                return true;
            } catch (e) {
                console.error("Error saving clients:", e);
                let isQuota = e.name === 'QuotaExceededError' || e.code === 22;

                if (isQuota) {
                    // Check if storage is actually full or if it's a restriction (Private Mode)
                    let currentSize = 0;
                    for (let k in localStorage) {
                        if (localStorage.hasOwnProperty(k)) currentSize += localStorage[k].length;
                    }

                    if (currentSize < 1024 && this.clients.length < 5) {
                        // Less than 1KB used, but quota exceeded? Likely Private Mode.
                        showModal("⚠ ERROR DE ALMACENAMIENTO: Parece que está en 'Modo Incógnito' o 'Navegación Privada'.\n\nEn este modo, algunos navegadores bloquean el guardado de datos. Por favor, abra la aplicación en una ventana normal.");
                    } else {
                        showModal("⚠ MEMORIA LLENA: No se pueden guardar más datos.\nPor favor elimine clientes antiguos o fotos para liberar espacio.");
                    }
                } else {
                    showModal("Error crítico al guardar: " + e.message + "\n(Code: " + e.name + ")");
                }
                return false;
            }
        },

        addOrUpdate(clientData) {
            if (!clientData.name) return false;
            const existingIndex = this.clients.findIndex(c => c.name.toLowerCase() === clientData.name.toLowerCase());
            if (existingIndex >= 0) {
                this.clients[existingIndex] = { ...this.clients[existingIndex], ...clientData };
            } else {
                this.clients.push({ id: Date.now(), ...clientData });
            }
            this.save();
            return true;
        },

        delete(id) {
            this.clients = this.clients.filter(c => c.id !== id);
            this.save();
        },

        updateSuggestions() {
            const datalist = document.getElementById('client-suggestions');
            if (!datalist) return;
            datalist.innerHTML = '';
            this.clients.forEach(c => {
                const option = document.createElement('option');
                option.value = c.name;
                datalist.appendChild(option);
            });
        },

        renderList() {
            const tbody = document.getElementById('clients-table-body');
            if (!tbody) return;
            tbody.innerHTML = '';
            const filter = document.getElementById('search-client')?.value.toLowerCase() || '';
            this.clients
                .filter(c => c.name.toLowerCase().includes(filter))
                .forEach(c => {
                    const tr = document.createElement('tr');
                    tr.style.borderBottom = '1px solid #444';
                    const horseCount = c.horses ? c.horses.length : 0;
                    tr.innerHTML = `
                        <td style="padding: 12px; color:white;">${c.name}</td>
                        <td style="padding: 12px; color:#ddd;">${c.type === 'criadero' ? 'Criadero' : 'Natural'}</td>
                        <td style="padding: 12px; color:#ddd;">${c.criaderoName || '-'}</td>
                        <td style="padding: 12px; color:white;">${c.phone || ''}<br><small>${c.email || ''}</small></td>
                        <td style="padding: 12px; white-space: nowrap;">
                            <!-- Generar Factura (Elegant) -->
                            <button onclick="generateInvoicePDF('${c.id}')" class="icon-btn" title="Generar Factura">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" stroke-width="1.25" stroke="#D4AF37" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                  <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                  <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                                  <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                                  <path d="M9 15l2 2l4 -4" />
                                </svg>
                            </button>

                            <!-- Gestionar Caballos (Elegant) -->
                            <button onclick="manageClientHorses(${c.id})" class="icon-btn" style="position: relative;" title="Gestionar Caballos">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" stroke-width="1.25" stroke="#D4AF37" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                  <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                  <path d="M5.8 5a2 2 0 1 1 3.2 0l-1.8 1.6l-1.4 -1.6" />
                                  <path d="M7 13l-3 -8l3.2 0l6 4l5.3 0l1.5 5l-2.6 .4l-1.4 -1.4" />
                                  <path d="M15 13l-1.5 9l-3.5 0l-4 -5l-3.5 0" />
                                  <path d="M10 13l-1.5 -9" />
                                </svg>
                                ${horseCount > 0 ? `<span style="position: absolute; top: -8px; right: -8px; background: #111; color: #D4AF37; border: 1px solid #D4AF37; border-radius: 50%; width: 16px; height: 16px; font-size: 9px; display: flex; align-items: center; justify-content: center; font-weight: 700; box-shadow: 0 0 5px rgba(0,0,0,0.5);">${horseCount}</span>` : ''}
                            </button>

                            <!-- Editar (Elegant) -->
                            <button onclick="editClient(${c.id})" class="icon-btn" title="Editar">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" stroke-width="1.25" stroke="#D4AF37" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                  <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                  <path d="M4 20h4l10.5 -10.5a1.5 1.5 0 0 0 -4 -4l-10.5 10.5v4" />
                                  <path d="M13.5 6.5l4 4" />
                                </svg>
                            </button>

                            <!-- Eliminar (Elegant) -->
                            <button onclick="deleteClient(${c.id})" class="icon-btn" title="Eliminar">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" stroke-width="1.25" stroke="#D4AF37" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                  <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                  <path d="M4 7l16 0" />
                                  <path d="M10 11l0 6" />
                                  <path d="M14 11l0 6" />
                                  <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                                  <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                                </svg>
                            </button>
                        </td>`;
                    tbody.appendChild(tr);
                });
        }
    };

    // State for Invoice Modal
    let currentInvoiceData = { doc: null, client: null, total: 0, dateStr: '', items: [] };

    // 1. Calculate Items Logic
    window.calculateInvoiceItems = (client) => {
        let items = [];
        const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

        if (client.horses && client.horses.length > 0) {
            client.horses.forEach(h => {
                const sPrice = window.SERVICE_PRICES[h.serviceType] || 0;
                const sName = (h.serviceType || 'Servicio').replace('_', ' ').toUpperCase();

                // Add Service Item
                items.push({
                    type: 'service',
                    desc: `Ejemplar: ${h.name} - ${sName}`,
                    price: sPrice,
                    priceFmt: fmt(sPrice)
                });

                // Add Extras
                if (h.extras) {
                    h.extras.forEach(ex => {
                        const exPrice = window.EXTRAS_COSTS[ex] || 0;
                        items.push({
                            type: 'extra',
                            desc: ` - Extra: ${ex}`,
                            price: exPrice,
                            priceFmt: fmt(exPrice)
                        });
                    });
                }
            });
        } else {
            items.push({ type: 'info', desc: "Sin caballos registrados", price: 0, priceFmt: fmt(0) });
        }
        return items;
    };

    // 2. Render PDF Logic
    window.renderInvoicePDF = (client, items, customDate = null) => {
        const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // --- HEADER ---
        doc.setFillColor(30, 30, 30); doc.rect(0, 0, 210, 40, 'F');
        doc.setFont("helvetica", "bold"); doc.setTextColor(255, 255, 255); doc.setFontSize(22);
        doc.text("NIVAS LEGADO EQUINO", 105, 15, { align: "center" });
        doc.setFontSize(10); doc.setFont("helvetica", "normal");
        doc.text("Nit: 900.123.456-7 | Cel: +57 301 635 3675", 105, 25, { align: "center" });
        doc.text("Pasion por la tradiccion y la excelencia equina.", 105, 32, { align: "center" });

        // --- DETAILS ---
        doc.setTextColor(0, 0, 0); doc.setFontSize(16); doc.text("FACTURA DE COBRO", 14, 55);

        // Use custom date if provided, else now
        const date = customDate ? new Date(customDate + 'T12:00:00') : new Date(); // Adding time to avoid timezone shift
        const dateStr = date.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });

        // Billing Period (Month Year)
        const periodStr = date.toLocaleDateString('es-CO', { year: 'numeric', month: 'long' }).toUpperCase();

        // Create a shorter invoice number: FEC-[YY][MM]-[Last 4 of Client ID]
        const shortId = client.id.toString().slice(-4);
        const yearShort = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const invoiceNum = `FEC-${yearShort}${month}-${shortId}`;

        doc.setFontSize(10);
        doc.text(`Fecha de Emisión: ${dateStr}`, 14, 62);
        doc.text(`Periodo de Facturación: ${periodStr}`, 14, 67);
        doc.text(`No. Factura: ${invoiceNum}`, 14, 72);

        // --- CLIENT ---
        doc.setFillColor(240, 240, 240); doc.roundedRect(14, 80, 182, 25, 3, 3, 'F');
        doc.setFont("helvetica", "bold"); doc.text("CLIENTE:", 20, 87);
        doc.setFont("helvetica", "normal"); doc.text(client.name, 20, 93); doc.text(client.email || "Sin Email", 20, 99);

        // --- ITEMS ---
        let y = 115;

        // Helper to draw table headers
        const drawHeaders = (currentY) => {
            doc.setFillColor(200, 200, 200); doc.rect(14, currentY, 182, 10, 'F');
            doc.setFont("helvetica", "bold"); doc.text("Descripción", 20, currentY + 7); doc.text("Valor", 170, currentY + 7);
            doc.setFont("helvetica", "normal"); // Reset font
            return currentY + 15;
        };

        y = drawHeaders(y);

        let total = 0;
        doc.setFont("helvetica", "normal");

        items.forEach((item, index) => {
            // Check for page overflow
            if (y > 270) {
                doc.addPage();
                y = 20; // Top margin for new page
                y = drawHeaders(y);
            }

            // Basic styling based on type (optional)
            if (item.type === 'service') doc.setFont("helvetica", "bold");
            else doc.setFont("helvetica", "normal");

            doc.text(item.desc, 20, y);
            doc.text(fmt(item.price), 170, y);

            total += item.price;
            y += 6;

            // Divider for services
            if (item.type === 'service' || (item.desc.includes('Extra') && !items[items.indexOf(item) + 1]?.desc.includes('Extra'))) {
                doc.setDrawColor(220, 220, 220); doc.line(14, y, 196, y); y += 4;
            }
        });

        // --- TOTAL ---
        // Ensure space for total block
        if (y > 260) {
            doc.addPage();
            y = 20;
        }
        y += 5;
        doc.setFillColor(240, 240, 240); doc.rect(120, y, 76, 12, 'F');
        doc.setFont("helvetica", "bold"); doc.setFontSize(12);
        doc.text("TOTAL:", 125, y + 8); doc.text(fmt(total), 190, y + 8, { align: "right" });

        doc.setFontSize(8); doc.setFont("helvetica", "italic");
        doc.text("Gracias por confiar en Criadero La Lujuria.", 105, 270, { align: "center" });

        return { doc, total, dateStr };
    };

    // 3. Orchestrator
    window.generateInvoicePDF = (input) => {
        let client = null;
        if (typeof input === 'object') {
            client = input;
        } else {
            client = ClientManager.clients.find(c => c.id == input);
        }

        if (!client) { alert("Error: Cliente no encontrado."); return; }
        if (window.jspdf && window.jspdf.jsPDF) {
            // Already loaded
        } else if (!window.jspdf) {
            alert("Error: Librería PDF no cargada."); return;
        }

        try {
            // Initialize Date Input with Today
            const dateInput = document.getElementById('invoice-date');
            if (dateInput) {
                dateInput.valueAsDate = new Date();
            }

            // Calculate initial items
            const items = window.calculateInvoiceItems(client);

            // Render
            const result = window.renderInvoicePDF(client, items, dateInput ? dateInput.value : null);

            // Store Global State
            currentInvoiceData = {
                doc: result.doc,
                client: client,
                total: result.total,
                dateStr: result.dateStr,
                items: items // Store items for editing
            };

            // Update UI
            console.log("DEBUG: Checkpoint 1000");
            const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
            document.getElementById('invoice-modal-client').textContent = client.name;
            document.getElementById('invoice-modal-total').textContent = `Total: ${fmt(result.total)}`;

            // Populate Horse Selector
            setupInvoiceExtrasUI(client);

            // Show Modal
            document.getElementById('invoice-modal').style.display = 'flex';

            // Reset Edit Mode (if any)
            document.getElementById('edit-invoice-section').style.display = 'none';
            document.getElementById('invoice-actions').style.display = 'flex';

            // setupInvoiceEventHandlers(); Removed in favor of global functions

            // Render Items List for editing
            renderInvoiceItemsList();

        } catch (e) {
            console.error(e);
            alert("Error al generar: " + e.message);
        }
    };

    // --- ONE-OFF SERVICES LOGIC ---
    window.renderInvoiceItemsList = () => {
        const list = document.getElementById('invoice-items-list');
        if (!list) return;

        list.innerHTML = '';
        const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

        currentInvoiceData.items.forEach((item, index) => {
            const div = document.createElement('div');
            div.style.cssText = 'display: flex; justify-content: space-between; margin-bottom: 4px; border-bottom: 1px dotted #ddd; padding-bottom: 2px;';

            // Allow deleting only custom added items (optional, or all)
            // For now, allow deleting any item to give full control
            const deleteBtn = `<span onclick="removeItemFromInvoice(${index})" style="color: red; cursor: pointer; font-weight: bold; margin-left: 5px;">&times;</span>`;

            div.innerHTML = `
                <span style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.desc}</span>
                <span style="font-weight: bold; font-size: 0.9em;">${fmt(item.price)} ${deleteBtn}</span>
            `;
            list.appendChild(div);
        });
    };

    window.setupInvoiceExtrasUI = (client) => {
        const select = document.getElementById('extra-horse-select');
        if (!select) return;

        select.innerHTML = '<option value="">-- Sin Caballo Específico --</option>';

        if (client.horses && client.horses.length > 0) {
            select.style.display = 'block';
            client.horses.forEach(h => {
                const opt = document.createElement('option');
                opt.value = h.name;
                opt.textContent = h.name;
                select.appendChild(opt);
            });
        } else {
            select.style.display = 'none'; // Hide if no horses
        }
    };

    window.addOneOffService = () => {
        const type = document.getElementById('extra-type').value;
        const descInput = document.getElementById('extra-desc');
        const priceInput = document.getElementById('extra-price');
        const horseSelect = document.getElementById('extra-horse-select');

        const price = parseFloat(priceInput.value);
        if (!price || price <= 0) {
            alert("Por favor ingrese un precio válido.");
            return;
        }

        let horsePrefix = "";
        if (horseSelect && horseSelect.value) {
            horsePrefix = `[${horseSelect.value}] `;
        }

        const fullDesc = `${type}: ${horsePrefix}${descInput.value || 'Servicio General'}`;

        // Add to items
        currentInvoiceData.items.push({
            type: 'service', // Mark as service so it gets bolded/styled if needed
            desc: fullDesc,
            price: price,
            qty: 1
        });

        // Clear inputs
        descInput.value = '';
        priceInput.value = '';
        if (horseSelect) horseSelect.value = "";

        // Regenerate Invoice Wrapper
        updateInvoiceAfterChange();
    };

    window.removeItemFromInvoice = (index) => {
        if (!confirm("¿Eliminar este item de la factura?")) return;
        currentInvoiceData.items.splice(index, 1);
        updateInvoiceAfterChange();
    };

    function updateInvoiceAfterChange() {
        // Re-generate PDF with new items
        const result = window.renderInvoicePDF(currentInvoiceData.client, currentInvoiceData.items);
        currentInvoiceData.doc = result.doc;
        currentInvoiceData.total = result.total;

        // Update Total UI
        const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
        document.getElementById('invoice-modal-total').textContent = `Total: ${fmt(result.total)}`;

        // Re-render list
        renderInvoiceItemsList();
    }

    // --- GLOBAL INVOICE ACTIONS ---
    function validateInvoiceData() {
        if (!currentInvoiceData || !currentInvoiceData.doc) {
            alert("Error: No se ha generado ninguna factura. Intente abrir la ventana de nuevo.");
            return false;
        }
        return true;
    }

    window.previewInvoice = () => {
        if (!validateInvoiceData()) return;
        try {
            const blob = currentInvoiceData.doc.output('bloburl');
            window.open(blob, '_blank');
        } catch (e) { alert("Error al previsualizar: " + e.message); }
    };

    window.downloadInvoice = () => {
        if (!validateInvoiceData()) return;
        try {
            const name = currentInvoiceData.client.name.replace(/[^a-zA-Z0-9]/g, '_');
            currentInvoiceData.doc.save(`Factura_${name}_${currentInvoiceData.dateStr}.pdf`);
        } catch (e) { alert("Error al descargar: " + e.message); }
    };

    window.sendInvoiceWhatsApp = () => {
        if (!validateInvoiceData()) return;
        try {
            const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
            const msg = `Hola ${currentInvoiceData.client.name}, adjunto la factura de este mes.\n\nTotal a Pagar: ${fmt(currentInvoiceData.total)}\n\nQuedamos atentos a tu pago.`;
            const phone = currentInvoiceData.client.phone || '';
            window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
        } catch (e) { alert("Error WhatsApp: " + e.message); }
    };

    window.sendInvoiceEmail = () => {
        if (!validateInvoiceData()) return;
        try {
            const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
            const subject = `Factura de Cobro - ${currentInvoiceData.client.name}`;
            const body = `Hola ${currentInvoiceData.client.name},\n\nAdjuntamos el resumen de su factura.\n\nTotal a Pagar: ${fmt(currentInvoiceData.total)}\n\nSaludos,\nCriadero La Lujuria`;
            window.location.href = `mailto:${currentInvoiceData.client.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        } catch (e) { alert("Error Email: " + e.message); }
    };

    // Edit and Regenerate Logic
    window.toggleEditInvoiceMode = () => {
        document.getElementById('invoice-actions').style.display = 'none';
        document.getElementById('edit-invoice-section').style.display = 'block';
        renderEditItemsList();
    };

    window.addInvoiceCustomItem = () => {
        const desc = document.getElementById('new-item-desc').value;
        const price = parseFloat(document.getElementById('new-item-price').value);
        if (desc && price) {
            currentInvoiceData.items.push({ type: 'custom', desc: desc, price: price });
            renderEditItemsList();
            document.getElementById('new-item-desc').value = '';
            document.getElementById('new-item-price').value = '';
        } else {
            alert("Ingrese descripción y precio");
        }
    };

    window.regenerateInvoice = () => {
        const dateInput = document.getElementById('invoice-date');
        const customDate = dateInput ? dateInput.value : null;

        const result = window.renderInvoicePDF(currentInvoiceData.client, currentInvoiceData.items, customDate);
        currentInvoiceData.doc = result.doc;
        currentInvoiceData.total = result.total;

        // Update UI
        const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
        document.getElementById('invoice-modal-total').textContent = `Total: ${fmt(result.total)}`;

        // Switch back (if coming from edit mode - though this fn is simpler now)
        const editSection = document.getElementById('edit-invoice-section');
        if (editSection) editSection.style.display = 'none';

        // alert("Factura actualizada."); // Removed annoying alert on date change
    };

    function renderEditItemsList() {
        const list = document.getElementById('edit-items-list');
        list.innerHTML = '';
        const fmt = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

        currentInvoiceData.items.forEach((item, index) => {
            const div = document.createElement('div');
            div.style.display = 'flex'; div.style.justifyContent = 'space-between'; div.style.fontSize = '0.9rem'; div.style.marginBottom = '5px';
            div.innerHTML = `<span>${item.desc}</span> <span>${fmt(item.price)} <button onclick="removeInvoiceItem(${index})" style="color:red;border:none;background:none;cursor:pointer;">x</button></span>`;
            list.appendChild(div);
        });
    }

    window.removeInvoiceItem = (index) => {
        currentInvoiceData.items.splice(index, 1);
        renderEditItemsList();
    };

    window.checkInvoiceDue = () => {
        const today = new Date();
        const modal = document.getElementById('validation-modal');
        // If day >= 25, show alert if not shown this session
        if (today.getDate() >= 25 && !sessionStorage.getItem('invoiceAlertShown')) {
            alert("🔔 Recordatorio: Es fecha de generación de facturas (Día 25+). Por favor genere y envíe las facturas pendientes.");
            sessionStorage.setItem('invoiceAlertShown', 'true');
        }
    };

    // Call Check on Load
    // (This calls safely because scripts are deferred)
    setTimeout(window.checkInvoiceDue, 2000);

    // --- CLIENT HORSE MANAGEMENT Logic ---
    let currentClientForHorses = null;
    let editingClientHorseId = null; // Fix: Explicitly define this state variable

    window.manageClientHorses = (clientId) => {
        // Ensure type match (handle string/number difference)
        const client = ClientManager.clients.find(c => c.id == clientId);
        if (!client) { console.error("Client not found:", clientId); return; }

        currentClientForHorses = client;
        if (!client.horses) client.horses = [];

        // Reset Edit State
        editingClientHorseId = null;

        // Update UI
        document.getElementById('client-horses-title').textContent = `Caballos de: ${client.name}`;

        // Reset Form Button
        const btn = document.querySelector('#client-horses-modal .action-btn.primary-btn');
        if (btn) btn.textContent = "Guardar Caballo";

        // Reset Form Fields
        document.getElementById('ch-name').value = '';
        document.getElementById('ch-reg').value = '';
        document.getElementById('ch-color').value = '';
        document.getElementById('ch-sex').value = 'Macho';
        document.getElementById('ch-birth').value = '';
        document.getElementById('ch-age').value = '';
        document.getElementById('ch-paso').value = '';
        document.getElementById('ch-service').value = '';
        document.getElementById('ch-service-start').value = '';
        document.querySelectorAll('input[name="ch_extra"]').forEach(cb => cb.checked = false);

        // Reset Photo
        const img = document.getElementById('ch-preview-img');
        const placeholder = document.getElementById('ch-preview-placeholder');
        if (img) { img.style.display = 'none'; img.src = ''; }
        if (placeholder) placeholder.style.display = 'block';

        // Show Modal
        const modal = document.getElementById('client-horses-modal');
        modal.style.display = 'flex';

        renderClientHorses();
    };

    window.closeClientHorsesModal = () => {
        document.getElementById('client-horses-modal').style.display = 'none';
        ClientManager.renderList(); // Update count in list
        editingClientHorseId = null;
        currentClientForHorses = null;
    };

    window.goToClientsTab = () => {
        // Close modal if open
        window.closeClientHorsesModal();

        // Switch tab
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        const clientTabBtn = document.querySelector('.tab-button[data-tab="clientes"]');
        const clientTabContent = document.getElementById('tab-clientes');

        if (clientTabBtn) clientTabBtn.classList.add('active');
        if (clientTabContent) clientTabContent.classList.add('active');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.renderClientHorses = () => {
        const grid = document.getElementById('client-horses-grid');
        grid.innerHTML = '';

        if (!currentClientForHorses || !currentClientForHorses.horses || currentClientForHorses.horses.length === 0) {
            grid.innerHTML = '<p style="color: #888; grid-column: 1/-1; text-align: center;">Este cliente no tiene caballos registrados aún.</p>';
            return;
        }

        currentClientForHorses.horses.forEach(h => {
            const card = document.createElement('div');
            card.className = 'horse-card';

            // Photo handling
            const imgTag = h.photo ? `<img src="${h.photo}" alt="${h.name}">` : `<div style="width:100%;height:100%;background:#333;display:flex;justify-content:center;align-items:center;color:#aaa;">Sin Foto</div>`;

            card.innerHTML = `
                <div class="card-image">
                    ${imgTag}
                    <div class="card-badge">${h.paso ? h.paso.split(' - ')[0] : 'UNK'}</div>
                </div>
                <div class="card-details" style="padding: 15px;">
                    <h4>${h.name}</h4>
                    <div class="detail-row"><small>Reg:</small> ${h.reg || '-'}</div>
                    <div class="detail-row"><small>Edad:</small> ${h.age || '-'}</div>
                    <div class="detail-row"><small>Paso:</small> <span style="font-size:0.9em">${h.paso || '-'}</span></div>
                    <div class="detail-row"><small>Sexo:</small> ${h.sex || '-'}</div>
                    
                    <div class="detail-row" style="margin-top: 5px; border-top: 1px dashed #444; padding-top: 5px;">
                        <small>Servicio:</small> <span style="color:#D4AF37; font-weight:bold;">${h.serviceType ? h.serviceType : 'Ninguno'}</span>
                    </div>
                    ${h.serviceStart ? `<div class="detail-row"><small>Inicio:</small> ${h.serviceStart}</div>` : ''}
                    
                    ${h.extras && h.extras.length > 0 ?
                    `<div style="margin-top:5px; font-size:0.85em; color:#bbb;">
                            <small>Extras:</small> <br> 
                            ${h.extras.map(e => `<span style="background:#555; padding:2px 4px; border-radius:3px; margin-right:3px;">${e}</span>`).join('')}
                         </div>`
                    : ''}
                </div>
                <div class="card-actions" style="border-top: 1px solid #444; padding: 10px; display: flex; gap: 5px;">
                    <button class="action-btn" onclick="editClientHorse(${h.id})" style="flex: 1; padding: 8px; font-size: 0.9em; justify-content: center;"><i class="fa-solid fa-pen-to-square"></i> Editar</button>
                    <button class="action-btn" onclick="deleteClientHorse(${h.id})" style="flex: 1; padding: 8px; font-size: 0.9em; justify-content: center;"><i class="fa-solid fa-trash-can"></i> Eliminar</button>
                </div>
             `;
            grid.appendChild(card);
        });
    };

    window.calculateAgeClientHorse = () => {
        const input = document.getElementById('ch-birth');
        const output = document.getElementById('ch-age');
        if (!input || !output || !input.value) return;

        // Robust parsing "YYYY-MM-DD"
        const parts = input.value.split('-');
        if (parts.length !== 3) return;

        const birthYear = parseInt(parts[0], 10);
        const birthMonth = parseInt(parts[1], 10) - 1;
        const birthDay = parseInt(parts[2], 10);

        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        const currentDay = today.getDate();

        let years = currentYear - birthYear;
        let months = currentMonth - birthMonth;

        if (currentDay < birthDay) {
            months--;
        }

        if (months < 0) {
            years--;
            months += 12;
        }

        output.value = `${years} Años, ${months} Meses`;
    };

    window.editClientHorse = (horseId) => {
        const horse = currentClientForHorses.horses.find(h => h.id == horseId);
        if (!horse) {
            console.error("Horse not found for edit:", horseId);
            return;
        }

        editingClientHorseId = horse.id;
        document.getElementById('ch-name').value = horse.name || '';
        document.getElementById('ch-reg').value = horse.reg || '';
        document.getElementById('ch-color').value = horse.color || '';
        document.getElementById('ch-sex').value = horse.sex || 'Macho';
        document.getElementById('ch-birth').value = horse.birth || '';
        document.getElementById('ch-age').value = horse.age || '';
        document.getElementById('ch-paso').value = horse.paso || '';
        document.getElementById('ch-service').value = horse.serviceType || '';
        document.getElementById('ch-service-start').value = horse.serviceStart || '';

        // Populate Extras
        const extras = horse.extras || [];
        document.querySelectorAll('input[name="ch_extra"]').forEach(cb => {
            cb.checked = extras.includes(cb.value);
        });

        // Preview Photo
        const img = document.getElementById('ch-preview-img');
        const placeholder = document.getElementById('ch-preview-placeholder');
        if (horse.photo && horse.photo.length > 50) {
            img.src = horse.photo;
            img.style.display = 'block';
            img.classList.remove('hidden'); // CRITICAL FIX
            placeholder.style.display = 'none';
        } else {
            img.style.display = 'none';
            img.classList.add('hidden');
            img.src = '';
            placeholder.style.display = 'block';
        }

        const btn = document.querySelector('#client-horses-modal .action-btn.primary-btn');
        if (btn) btn.textContent = "Actualizar Caballo";
    };

    window.saveClientHorse = () => {
        try {
            if (!currentClientForHorses) {
                showModal("Error: No hay cliente seleccionado.");
                return;
            }

            const name = document.getElementById('ch-name').value;
            if (!name || name.trim() === "") {
                showModal("Introduzca el nombre del caballo");
                return;
            }

            const img = document.getElementById('ch-preview-img');

            // Photo Logic
            const hasVisiblePhoto = img && !img.classList.contains('hidden') && img.style.display !== 'none';
            const hasValidSrc = img && img.src && img.src.length > 100;
            const finalPhoto = (hasVisiblePhoto && hasValidSrc) ? img.src : null;

            const selectedExtras = [];
            document.querySelectorAll('input[name="ch_extra"]:checked').forEach(cb => {
                selectedExtras.push(cb.value);
            });

            const horseData = {
                name: name,
                reg: document.getElementById('ch-reg').value || '',
                color: document.getElementById('ch-color').value || '',
                sex: document.getElementById('ch-sex').value || 'Macho',
                birth: document.getElementById('ch-birth').value || '',
                age: document.getElementById('ch-age').value || '',
                paso: document.getElementById('ch-paso').value || '',
                serviceType: document.getElementById('ch-service').value || '',
                serviceStart: document.getElementById('ch-service-start').value || '',
                extras: selectedExtras,
                photo: finalPhoto
            };

            // PERSISTENCE CHECK (Crucial Fix)
            if (!horseData.photo && editingClientHorseId) {
                const existing = currentClientForHorses.horses.find(h => h.id === editingClientHorseId);
                if (existing && existing.photo) {
                    horseData.photo = existing.photo;
                }
            }

            let successMsg = "";
            let saved = false;

            if (editingClientHorseId) {
                // Update Existing
                const index = currentClientForHorses.horses.findIndex(h => h.id === editingClientHorseId);
                if (index !== -1) {
                    currentClientForHorses.horses[index] = {
                        ...currentClientForHorses.horses[index],
                        ...horseData
                    };
                    successMsg = "¡Caballo Actualizado Correctamente!";
                    saved = true;
                } else {
                    alert("Error: ID de edición no encontrado en la lista.");
                }
                editingClientHorseId = null;
                const btn = document.querySelector('#client-horses-modal .action-btn.primary-btn');
                if (btn) btn.textContent = "Guardar Caballo";
            } else {
                // Create New
                const newHorse = { id: Date.now(), ...horseData };
                currentClientForHorses.horses.push(newHorse);
                successMsg = "¡Caballo Agregado al Cliente Correctamente!";
                saved = true;
            }

            if (saved) {
                if (ClientManager.save()) {
                    renderClientHorses();

                    // Force update of financial balance to reflect new income
                    if (typeof updateGrandTotalOperational === 'function') {
                        updateGrandTotalOperational();
                    }

                    // Cleanup
                    document.getElementById('ch-name').value = '';
                    document.getElementById('ch-reg').value = '';
                    document.getElementById('ch-color').value = '';
                    document.getElementById('ch-age').value = '';
                    document.getElementById('ch-birth').value = '';
                    document.getElementById('ch-paso').value = '';
                    document.getElementById('ch-service').value = '';
                    document.getElementById('ch-service-start').value = '';
                    document.querySelectorAll('input[name="ch_extra"]').forEach(cb => cb.checked = false);

                    if (document.getElementById('ch-photo')) document.getElementById('ch-photo').value = '';
                    if (img) {
                        img.style.display = 'none';
                        img.classList.add('hidden');
                        img.src = '';
                    }
                    const placeholder = document.getElementById('ch-preview-placeholder');
                    if (placeholder) placeholder.style.display = 'block';

                    setTimeout(() => { showModal(successMsg); }, 200);
                } else {
                    // Save failed (likely quota)
                    // Optional: revert memory change? For now, the modal in save() handles the alert.
                }
            }

        } catch (e) {
            console.error("Save Error:", e);
            showModal("Error al guardar: " + e.message);
        }
    };

    // Previous deleteClientHorse removed in favor of late-definition with Modal support.

    // Helper: Consolidated Save Function
    // Helper: Consolidated Save Function
    console.log("DEBUG: Checkpoint 1500");
    window.saveClientFromForm = () => {
        // Use window explicitly to ensure global access if needed, though local scope is fine here
        const nameInput = document.getElementById('client-name');
        const name = nameInput ? nameInput.value.trim() : '';
        const type = document.getElementById('client-type')?.value || 'natural';
        const criadero = document.getElementById('client-criadero')?.value || '';
        const phone = document.getElementById('client-phone')?.value || '';
        const email = document.getElementById('client-email')?.value || '';

        if (!name) {
            showModal('Por favor, ingrese el nombre del cliente para continuar.');
            if (nameInput) nameInput.focus();
            return false;
        }

        try {
            // Ensure ClientManager is available
            if (typeof ClientManager === 'undefined') {
                console.error("ClientManager is undefined");
                alert("Error Crítico: El sistema de gestión de clientes no está cargado.");
                return false;
            }

            const clientData = { name, type, criaderoName: criadero, phone, email };
            const result = ClientManager.addOrUpdate(clientData);

            if (result) {
                return true;
            } else {
                showModal('No se pudo guardar el cliente. Verifique los datos.');
                return false;
            }
        } catch (e) {
            console.error("Error saving client form:", e);
            showModal("Error al intentar guardar el cliente: " + e.message);
            return false;
        }
    };

    // Global Exposure
    // Global Exposure
    window.deleteClient = (id) => {
        window.showConfirmModal("¿Desea eliminar este cliente y todos sus datos? Esta acción no se puede deshacer.", () => {
            try {
                // Atomic Deletion Logic
                const rawData = localStorage.getItem(ClientManager.key);
                if (rawData) {
                    let allClients = JSON.parse(rawData);
                    const originalLen = allClients.length;
                    allClients = allClients.filter(c => c.id != id); // Loose match likely sufficient here, but robust

                    if (allClients.length < originalLen) {
                        localStorage.setItem(ClientManager.key, JSON.stringify(allClients));
                        ClientManager.clients = allClients; // Sync memory
                        ClientManager.renderList();
                        ClientManager.updateSuggestions();
                        showModal("Cliente eliminado correctamente.");
                    } else {
                        showModal("Error: Cliente no encontrado para eliminar.");
                    }
                }
            } catch (e) {
                console.error(e);
                showModal("Error al eliminar cliente: " + e.message);
            }
        });
    };

    // --- MODAL EDIT LOGIC (Fixed) ---
    const editModal = document.getElementById('edit-client-modal');
    console.log("DEBUG: Checkpoint 1620");
    const closeEditModalBtn = document.getElementById('close-edit-modal-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const saveEditClientBtn = document.getElementById('save-edit-client-btn');

    window.createClient = () => {
        console.log("DEBUG: createClient CALLED");
        // Find modal dynamically to be robust
        const modal = document.getElementById('edit-client-modal');
        if (!modal) {
            console.error("Critical Error: 'edit-client-modal' not found in DOM.");
            alert("Error del Sistema: No se encuentra la ventana de registro de clientes. Por favor recargue la página.");
            return;
        }

        // Clear fields
        const ids = ['edit-client-id', 'edit-client-name', 'edit-client-criadero', 'edit-client-phone', 'edit-client-email'];
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        if (document.getElementById('edit-client-type')) document.getElementById('edit-client-type').value = 'natural';

        // Change Title
        const headerTitle = modal.querySelector('h3');
        if (headerTitle) headerTitle.textContent = "Nuevo Cliente";

        // Show
        modal.classList.remove('hidden');
        modal.style.display = 'flex';

        // Focus name
        setTimeout(() => document.getElementById('edit-client-name')?.focus(), 100);
    };

    window.editClient = (id) => {
        const modal = document.getElementById('edit-client-modal');
        if (!modal) {
            alert("Error: No se encontró la ventana de edición.");
            return;
        }

        // Change Title back to Edit
        const headerTitle = modal.querySelector('h3');
        if (headerTitle) headerTitle.textContent = "Editar Cliente";

        const client = ClientManager.clients.find(c => c.id === id);
        if (client) {
            if (document.getElementById('edit-client-id')) document.getElementById('edit-client-id').value = client.id;
            if (document.getElementById('edit-client-name')) document.getElementById('edit-client-name').value = client.name;
            if (document.getElementById('edit-client-type')) document.getElementById('edit-client-type').value = client.type || 'natural';
            if (document.getElementById('edit-client-criadero')) document.getElementById('edit-client-criadero').value = client.criaderoName || '';
            if (document.getElementById('edit-client-phone')) document.getElementById('edit-client-phone').value = client.phone || '';
            if (document.getElementById('edit-client-email')) document.getElementById('edit-client-email').value = client.email || '';

            modal.classList.remove('hidden');
            modal.style.display = 'flex';
        }
    };

    function closeEditModal() {
        const modal = document.getElementById('edit-client-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    }

    if (closeEditModalBtn) closeEditModalBtn.addEventListener('click', closeEditModal);
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditModal);

    if (saveEditClientBtn) {
        saveEditClientBtn.addEventListener('click', () => {
            const idInput = document.getElementById('edit-client-id');
            const id = idInput && idInput.value ? parseInt(idInput.value) : null; // Null if new
            const name = document.getElementById('edit-client-name')?.value;
            const type = document.getElementById('edit-client-type')?.value;
            const criadero = document.getElementById('edit-client-criadero')?.value;
            const phone = document.getElementById('edit-client-phone')?.value;
            const email = document.getElementById('edit-client-email')?.value;

            if (!name) { showModal('El nombre es obligatorio.'); return; }

            if (id) {
                // UPDATE
                const clientIndex = ClientManager.clients.findIndex(c => c.id === id);
                if (clientIndex >= 0) {
                    ClientManager.clients[clientIndex] = {
                        ...ClientManager.clients[clientIndex],
                        name, type, criaderoName: criadero, phone, email
                    };
                    ClientManager.save();
                    closeEditModal();
                    showModal('Cliente actualizado correctamente.');
                } else {
                    showModal('Error: Cliente no encontrado.');
                }
            } else {
                // CREATE NEW
                ClientManager.addOrUpdate({ name, type, criaderoName: criadero, phone, email });
                closeEditModal();
                showModal('Cliente creado correctamente.');
            }
        });
    }

    ClientManager.init();
    renderHorses();

    const searchInput = document.getElementById('search-client');
    if (searchInput) searchInput.addEventListener('input', () => ClientManager.renderList());

    const nameInput = document.getElementById('client-name');
    if (nameInput) {
        nameInput.addEventListener('change', (e) => {
            const val = e.target.value;
            const found = ClientManager.clients.find(c => c.name === val);
            if (found) {
                document.getElementById('client-phone').value = found.phone || '';
                document.getElementById('client-email').value = found.email || '';
                document.getElementById('client-type').value = found.type || 'natural';
                document.getElementById('client-criadero').value = found.criaderoName || '';
            }
        });
    }

    function getQuoteSummary() {
        const rows = document.querySelectorAll('#cart-items tr:not(.empty-cart-msg)');
        let summary = "";
        rows.forEach(row => {
            const cols = row.querySelectorAll('td');
            if (cols.length > 0) summary += `- ${cols[0].innerText} ${cols[1].innerText.replace(/\n/g, ' ')}: ${cols[2].innerText}\n`;
        });
        const total = document.querySelector('#cart-grand-total')?.textContent || '$0';
        return { summary, total };
    }

    const btnPdf = document.getElementById('btn-pdf');
    console.log("Debug: Searching for btn-pdf...", btnPdf); // Added Debug Log
    if (btnPdf) {
        btnPdf.onclick = (e) => {
            if (e) e.preventDefault();
            console.log("PDF Button Clicked"); // Debug log

            if (!window.saveClientFromForm()) {
                console.warn("Client save failed, aborting PDF generation.");
                return;
            }

            const name = document.getElementById('client-name').value;
            const type = document.getElementById('client-type').value;
            const criadero = document.getElementById('client-criadero').value;

            if (window.jspdf) {
                try {
                    const { jsPDF } = window.jspdf;
                    const doc = new jsPDF();

                    // Header
                    doc.setFont("helvetica", "bold"); doc.setFontSize(22);
                    doc.setTextColor(212, 175, 55); // Gold color
                    doc.text("COTIZACIÓN", 20, 20);

                    doc.setFontSize(14);
                    doc.setTextColor(0, 0, 0);
                    doc.text("NIVAS LEGADO EQUINO", 20, 28);

                    // Client Info
                    doc.setDrawColor(200);
                    doc.line(20, 32, 190, 32);

                    doc.setFontSize(11); doc.setFont("helvetica", "normal");
                    doc.text(`Cliente:`, 20, 42);
                    doc.setFont("helvetica", "bold"); doc.text(name, 40, 42);

                    doc.setFont("helvetica", "normal");
                    doc.text(`Fecha:`, 140, 42);
                    doc.text(new Date().toLocaleDateString(), 155, 42);

                    if (type === 'criadero' && criadero) {
                        doc.text(`Criadero: ${criadero}`, 20, 48);
                    }

                    // Content
                    let y = 65;
                    doc.setFont("helvetica", "bold"); doc.setFontSize(12);
                    doc.setFillColor(240, 240, 240);
                    doc.rect(20, 55, 170, 8, 'F');
                    doc.text("Detalle de Servicios Solicitados", 25, 60);

                    const { summary, total } = getQuoteSummary();
                    doc.setFont("helvetica", "normal"); doc.setFontSize(10);

                    summary.split('\n').forEach(line => {
                        if (line.trim()) {
                            if (y > 270) { doc.addPage(); y = 20; }
                            doc.text(line, 25, y);
                            y += 8;
                        }
                    });

                    y += 10;
                    doc.setDrawColor(212, 175, 55);
                    doc.setLineWidth(0.5);
                    doc.line(20, y, 190, y);
                    y += 10;

                    doc.setFont("helvetica", "bold"); doc.setFontSize(14);
                    doc.text(`Total Mensual Estimado: ${total}`, 110, y);

                    // Footer
                    y += 30;
                    doc.setFontSize(10); doc.setTextColor(100);
                    doc.text("Esta cotización tiene una validez de 15 días.", 20, y);
                    doc.text("Gracias por confiar en NIVAS LEGADO EQUINO.", 20, y + 5);

                    doc.save(`Cotizacion_${name.replace(/\s+/g, '_')}.pdf`);

                    // --- RESET FORM & CART AFTER SAVE ---
                    setTimeout(() => {
                        // 1. Clear Client Data
                        if (document.getElementById('client-name')) document.getElementById('client-name').value = '';
                        if (document.getElementById('client-type')) document.getElementById('client-type').value = 'natural';
                        if (document.getElementById('client-criadero')) document.getElementById('client-criadero').value = '';
                        if (document.getElementById('client-phone')) document.getElementById('client-phone').value = '';
                        if (document.getElementById('client-email')) document.getElementById('client-email').value = '';

                        // 2. Clear Cart Table
                        const cartItems = document.getElementById('cart-items');
                        if (cartItems) {
                            cartItems.innerHTML = '<tr class="empty-cart-msg"><td colspan="3" style="text-align: center; color: #888; padding: 20px;">No hay servicios seleccionados</td></tr>';
                        }
                        const grandTotal = document.getElementById('cart-grand-total');
                        if (grandTotal) grandTotal.textContent = '$0';

                        // 3. Reset All Selections (Plans & Extras)
                        document.querySelectorAll('.plan-card input, .extra-card input').forEach(el => el.checked = false);
                        document.querySelectorAll('.active-plan').forEach(el => el.classList.remove('active-plan')); // Visual fix

                        // 4. Reset Inputs like Quantities
                        document.querySelectorAll('.qty-input').forEach(el => el.value = 1);

                        // Optional: Scroll to top of form
                        document.querySelector('.subtitle')?.scrollIntoView({ behavior: 'smooth' });

                    }, 800);
                } catch (pdfErr) {
                    console.error("PDF Generation Error", pdfErr);
                    showModal("Error al generar PDF: " + pdfErr.message);
                }
            } else {
                console.error("jspdf library not loaded");
                showModal('Error: La librería de PDF no se ha cargado correctamente. Verifique su conexión.');
            }
        };
    }

    const btnWhatsapp = document.getElementById('btn-whatsapp');
    if (btnWhatsapp) {
        btnWhatsapp.onclick = (e) => {
            if (e) e.preventDefault();
            if (!window.saveClientFromForm()) return; // Use updated function

            const name = document.getElementById('client-name').value;
            const { summary, total } = getQuoteSummary();
            // Verify summary isn't empty
            if (!summary || summary.trim() === "") {
                showModal("La cotización está vacía. Seleccione un plan primero.");
                return;
            }

            let msg = `*COTIZACIÓN - NIVAS LEGADO EQUINO*\n\nHola ${name || 'Cliente'},\nAquí el resumen de su solicitud:\n\n${summary}\n*Total Mensual: ${total}*\n\nQuedamos atentos a su confirmación.\nSaludos,\nNIVAS LEGADO EQUINO`;
            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
        };
    }

    const btnEmail = document.getElementById('btn-email');
    if (btnEmail) {
        btnEmail.onclick = (e) => {
            if (e) e.preventDefault();
            if (!window.saveClientFromForm()) return;

            const name = document.getElementById('client-name').value;
            const { summary, total } = getQuoteSummary();

            if (!summary || summary.trim() === "") {
                showModal("La cotización está vacía. Seleccione un plan primero.");
                return;
            }

            const body = `Hola ${name || 'Cliente'},\n\nGracias por su interés en NIVAS LEGADO EQUINO.\n\nA continuación, el detalle de su cotización:\n\n${summary}\nTotal Mensual Estimado: ${total}\n\nQuedamos a su disposición para cualquier duda.\n\nSaludos,\nNIVAS LEGADO EQUINO`;
            window.location.href = `mailto:?subject=Cotización - NIVAS LEGADO EQUINO&body=${encodeURIComponent(body)}`;
        };
    }

    // --- CUSTOM CONFIRMATION MODAL LOGIC ---
    let pendingConfirmAction = null;

    window.showConfirmModal = (msg, action) => {
        const modal = document.getElementById('confirmation-modal');
        const msgEl = document.getElementById('confirmation-msg');
        if (modal && msgEl) {
            msgEl.textContent = msg;
            pendingConfirmAction = action;
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
        } else {
            // Fallback if HTML missing
            if (confirm(msg)) action();
        }
    };

    const btnConfirmYes = document.getElementById('btn-confirm-yes');
    const btnConfirmNo = document.getElementById('btn-confirm-no');

    if (btnConfirmYes) {
        btnConfirmYes.onclick = () => {
            if (pendingConfirmAction) pendingConfirmAction();
            closeConfirmModal();
        };
    }

    if (btnConfirmNo) {
        btnConfirmNo.onclick = () => {
            closeConfirmModal();
        };
    }

    function closeConfirmModal() {
        const modal = document.getElementById('confirmation-modal');
        if (modal) {
            modal.style.display = 'none';
            modal.classList.add('hidden');
        }
        pendingConfirmAction = null;
    }

    window.deleteClientHorse = (horseId) => {
        window.showConfirmModal("¿Está seguro que desea eliminar este caballo de forma permanente?", () => {
            performDelete(horseId);
        });
    };

    function performDelete(horseId) {
        // NUCLEAR FIX: Force reload from Disk to ensure synchronization
        try {
            const rawData = localStorage.getItem(ClientManager.key);
            if (!rawData) {
                alert("Error Crítico: No se pudo leer la base de datos.");
                return;
            }
            const allClients = JSON.parse(rawData);

            // Find current client in the fresh data
            const cleanClient = allClients.find(c => c.id == currentClientForHorses.id);
            if (!cleanClient) {
                alert("Error: El cliente no existe en la base de datos guardada.");
                return;
            }

            // Perform Deletion on the fresh data
            const initialCount = cleanClient.horses ? cleanClient.horses.length : 0;
            // Filter converting everything to strings to be 100% sure of matches
            const targetIdStr = String(horseId);
            cleanClient.horses = (cleanClient.horses || []).filter(h => String(h.id) !== targetIdStr);

            if (cleanClient.horses.length < initialCount) {
                // SAVE DIRECTLY TO DISK
                localStorage.setItem(ClientManager.key, JSON.stringify(allClients));

                // Update In-Memory State to match disk
                ClientManager.clients = allClients;
                currentClientForHorses = cleanClient;

                // Render
                renderClientHorses();
                setTimeout(() => { showModal("Caballo eliminado correctamente."); }, 200);
            } else {
                showModal("No se pudo eliminar: El ID " + horseId + " no se encontró en la lista.");
            }
        } catch (e) {
            console.error(e);
            showModal("Error del Sistema: " + e.message);
        }
    }

    // --- DIAGNOSTIC & AUTO-RECOVERY ---
    const currentH = localStorage.getItem('my_horses');
    const legacyH = localStorage.getItem('horses');
    const isCurrentDemo = currentH && currentH.includes('Pegaso (Demo)');

    if ((!currentH || currentH === '[]' || isCurrentDemo) && legacyH && legacyH.length > 5) {
        console.warn("Data Loss Detected? Attempting recovery from legacy 'horses' key.");
        // Auto-restore or ask? Auto is safer for "My data is gone!" panic.
        // But let's ask to be polite, or show a toast.
        // Actually, if current is empty and legacy exists, just restore it.
        // The user said "Eliminaste", so they expect data.
        localStorage.setItem('my_horses', legacyH);
        renderHorses(); // Re-render immediately
        alert("Se han restaurado sus caballos desde la copia de seguridad.");
    }

    // --- BACKUP & RESTORE LOGIC ---
    window.exportData = () => {
        try {
            const data = {
                clients: ClientManager.clients,
                horses: getHorses(),
                timestamp: new Date().toISOString()
            };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `backup_criadero_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (e) {
            alert("Error al exportar: " + e.message);
        }
    };

    window.importData = () => {
        document.getElementById('import-file').click();
    };

    window.processImport = (input) => {
        const file = input.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);

                let restoredClients = 0;
                let restoredHorses = 0;

                if (data.clients && Array.isArray(data.clients)) {
                    ClientManager.clients = data.clients;
                    // Attempt to save, but don't fail if quota is full
                    try { localStorage.setItem(ClientManager.key, JSON.stringify(data.clients)); } catch (err) { console.warn("Could not persist clients to disk", err); }
                    ClientManager.renderList();
                    restoredClients = data.clients.length;
                }

                if (data.horses && Array.isArray(data.horses)) {
                    saveHorses(data.horses); // This uses localStorage inside
                    renderHorses();
                    restoredHorses = data.horses.length;
                }

                showModal(`¡Respaldo cargado correctamente!\n\nClientes: ${restoredClients}\nCaballos: ${restoredHorses}\n\nNota: Si tiene problemas de almacenamiento, recuerde exportar sus datos antes de cerrar.`);

            } catch (err) {
                console.error(err);
                alert("Error al importar el archivo: " + err.message);
            }
            // Clear input so same file can be selected again if needed
            input.value = '';
        };
        reader.readAsText(file);
    };

    initInsumosCalculator();
    loadAdminExpenses();
    updateCalculator();
});
console.log("DEBUG: APP END");
console.log("DEBUG: APP END");
