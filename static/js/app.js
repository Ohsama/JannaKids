document.addEventListener('DOMContentLoaded', () => {
    
    const wilayaSelect = document.getElementById('wilaya');
    const communeSelect = document.getElementById('commune');
    
    // Populate Wilayas from ALGERIA_DATA
    const wilayas = Object.keys(ALGERIA_DATA).sort();
    wilayas.forEach(w => {
        let opt = document.createElement('option');
        opt.value = w;
        opt.textContent = w;
        wilayaSelect.appendChild(opt);
    });

    wilayaSelect.addEventListener('change', () => {
        const selectedW = wilayaSelect.value;
        communeSelect.innerHTML = `<option value="" disabled selected data-i18n="commune_placeholder">${translations[currentLang].commune_placeholder || 'Commune *'}</option>`;
        
        if (selectedW && ALGERIA_DATA[selectedW]) {
            ALGERIA_DATA[selectedW].forEach(c => {
                let opt = document.createElement('option');
                opt.value = c;
                opt.textContent = c;
                communeSelect.appendChild(opt);
            });
            communeSelect.disabled = false;
        } else {
            communeSelect.disabled = true;
        }
        calculateTotal();
    });

    // Fetch Shipping Rules
    let shippingRules = {};
    fetch('/api/shipping')
        .then(r => r.json())
        .then(data => {
            shippingRules = data;
        })
        .catch(err => console.error(err));

    // Setup Total Calculation
    let isBundle = false;
    let currentDeliveryType = 'Domicile';
    let currentDeliveryCost = 0;

    const deliveryRadios = document.querySelectorAll('input[name="delivery_type"]');
    deliveryRadios.forEach(r => r.addEventListener('change', (e) => {
        currentDeliveryType = e.target.value;
        calculateTotal();
    }));

    function calculateTotal() {
        const basePrice = isBundle ? 4200 : 2200;
        let selectedWilaya = wilayaSelect.value;
        currentDeliveryCost = 0;
        
        if (selectedWilaya && shippingRules[selectedWilaya]) {
            if (currentDeliveryType === 'Domicile') {
                currentDeliveryCost = shippingRules[selectedWilaya].domicile;
            } else {
                currentDeliveryCost = shippingRules[selectedWilaya].desk;
            }
        }
        
        const overall = basePrice + currentDeliveryCost;
        finalTotal.textContent = overall + ' DA';
        priceCurrent.textContent = (isBundle ? 4200 : 2200) + ' DA';
    }

    bundleOffer.addEventListener('change', (e) => {
        isBundle = e.target.checked;
        if(isBundle) {
            bundleSecondProduct.classList.remove('hidden');
        } else {
            bundleSecondProduct.classList.add('hidden');
        }
        calculateTotal();
    });

    // Phone Validation
    const phoneInput = document.getElementById('phone');
    const phoneError = document.getElementById('phoneError');
    
    phoneInput.addEventListener('input', function(e) {
        // Allow only numbers
        this.value = this.value.replace(/\D/g, '');
    });

    function validatePhone(phone) {
        const regex = /^(05|06|07)\d{8}$/;
        return regex.test(phone);
    }

    // Carousel Logic
    let currentSlide = 0;
    const dots = document.querySelectorAll('.dot');
    const slides = document.querySelectorAll('.carousel-img');

    function updateSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        slides[index].classList.add('active');
        
        dots.forEach(d => d.classList.remove('active'));
        dots[index].classList.add('active');
    }

    if (slides.length > 0) {
        setInterval(() => {
            currentSlide = (currentSlide + 1) % slides.length;
            updateSlide(currentSlide);
        }, 3000);

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                currentSlide = index;
                updateSlide(currentSlide);
            });
        });

        const prevBtn = document.querySelector('.carousel-btn.prev');
        const nextBtn = document.querySelector('.carousel-btn.next');
        
        if(prevBtn && nextBtn) {
            prevBtn.addEventListener('click', () => {
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                updateSlide(currentSlide);
            });
            nextBtn.addEventListener('click', () => {
                currentSlide = (currentSlide + 1) % slides.length;
                updateSlide(currentSlide);
            });
        }
    }

    // Form Submission
    const submitBtn = document.getElementById('submitBtn');
    
    submitBtn.addEventListener('click', () => {
        // Validate Native Required
        const form = document.getElementById('checkoutForm');
        let isValid = form.checkValidity();
        
        if(!isValid) {
            form.reportValidity();
            return;
        }

        // Validate Phone strict
        const phone = phoneInput.value;
        if(!validatePhone(phone)) {
            phoneError.style.display = 'block';
            phoneInput.style.borderColor = '#dc2626';
            return;
        } else {
            phoneError.style.display = 'none';
            phoneInput.style.borderColor = '#e2e8f0';
        }

        if(isBundle) {
            const color2 = document.getElementById('color2').value;
            const size2 = document.getElementById('size2').value;
            if(!color2 || !size2) {
                alert("Veuillez sélectionner la couleur et la taille du 2ème ensemble.");
                return;
            }
        }

        const selectedDelivery = document.querySelector('input[name="delivery_type"]:checked').value;

        // Prepare data payload
        const data = {
            full_name: document.getElementById('fullName').value,
            phone: phone,
            wilaya: document.getElementById('wilaya').value,
            commune: document.getElementById('commune').value,
            color: document.getElementById('color').value + (isBundle ? ` / + ${document.getElementById('color2').value}` : ''),
            size: document.getElementById('size').value + (isBundle ? ` / + ${document.getElementById('size2').value}` : ''),
            bundle_requested: isBundle,
            delivery_type: selectedDelivery,
            delivery_cost: currentDeliveryCost
        };

        // UI state
        let originalText = submitBtn.textContent;
        submitBtn.textContent = 'Envoi en cours...';
        submitBtn.disabled = true;

        // Post to API
        fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(response => {
            if(response.success) {
                document.getElementById('successModal').style.display = 'flex';
                // optional redirect after a few seconds
                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            } else {
                alert("Erreur: " + response.error);
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        })
        .catch(err => {
            alert("Erreur de connexion");
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });

    });

    // Language Toggle Logic
    const translations = {
        fr: {
            top_banner: "🚚 Paiement à la livraison | Livraison 58 Wilayas",
            headline: "Polo Enfant d'Exception - Confort absolu (4-14 ans)",
            desc: "Offrez à votre enfant l'élégance et le confort qu'il mérite avec notre nouvelle collection.",
            bundle_title: "🔥 OFFRE SPÉCIALE 🔥",
            bundle_desc: "Profitez d'une réduction sur la livraison ou d'un cadeau avec la commande pour 2 !",
            bundle_checkbox: "Oui, je veux 2 ensembles pour 4200 DA !",
            bundle_second_target: "Deuxième produit :",
            color_1: "Choisir une couleur *",
            color_2: "Couleur du 2ème",
            color_bleu: "Bleu",
            color_rouge: "Rouge",
            color_noir: "Noir",
            color_blanc: "Blanc",
            color_gris: "Gris",
            size_1: "Âge/Taille *",
            size_2: "Âge/Taille du 2ème",
            section_title: "Commander Maintenant",
            name_placeholder: "Nom Complet *",
            phone_placeholder: "Numéro de Téléphone (05, 06, 07) *",
            wilaya_placeholder: "Sélectionnez la Wilaya *",
            commune_placeholder: "Commune de livraison *",
            delivery_type_title: "Type de livraison *",
            del_domicile: "Livraison à domicile",
            del_desk: "Bureau (Stop Desk)",
            total_text: "Total (Livraison incluse) :",
            submit_btn: "Confirmer Ma Commande",
            success_title: "Commande Réussie ! 🎉",
            success_desc: "Merci pour votre commande. Notre équipe vous contactera très bientôt pour la confirmation.",
            phone_error: "Le numéro doit contenir 10 chiffres et commencer par 05, 06 ou 07."
        },
        ar: {
            top_banner: "🚚 الدفع عند الاستلام | التوصيل لـ 58 ولاية",
            headline: "بولو للأطفال روعة - راحة كاملة (4-14 سنة)",
            desc: "فرح وليدك بالأناقة والراحة لي يستاهلها مع التشكيلة الجديدة تاعنا.",
            bundle_title: "🔥 عرض خاص 🔥",
            bundle_desc: "استفد من تخفيض في سعر التوصيل او هدية مع الطلب كي تدي 2 !",
            bundle_checkbox: "إيه، راني حاب 2 أطقم بـ 4200 دج!",
            bundle_second_target: "المنتج الثاني:",
            color_1: "خير اللون *",
            color_2: "لون الطقم الـ 2",
            color_bleu: "أزرق (Bleu)",
            color_rouge: "أحمر (Rouge)",
            color_noir: "أسود (Noir)",
            color_blanc: "أبيض (Blanc)",
            color_gris: "رمادي (Gris)",
            size_1: "العمر/المقياس *",
            size_2: "عمر/مقياس الـ 2",
            section_title: "اطلب ضرك",
            name_placeholder: "الاسم الكامل *",
            phone_placeholder: "رقم الهاتف (05، 06، 07) *",
            wilaya_placeholder: "خير الولاية *",
            commune_placeholder: "بلدية التوصيل *",
            delivery_type_title: "نوع التوصيل *",
            del_domicile: "توصيل للمنزل (Domicile)",
            del_desk: "مكتب التوصيل (Stop Desk)",
            total_text: "المجموع (بالتوصيل):",
            submit_btn: "أكد الطلب تاعي",
            success_title: "الطلب نجح! 🎉",
            success_desc: "يعطيك الصحة على الطلب. الفريق تاعنا راح يعيطلك في أقرب وقت باش نأكدو الطلبية.",
            phone_error: "الرقم لازم يكون فيه 10 أرقام ويبدا بـ 05، 06 ولا 07."
        }
    };

    let currentLang = 'ar';
    const langBtn = document.getElementById('langToggle');

    langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'ar' ? 'fr' : 'ar';
        
        // Update document direction
        document.documentElement.lang = currentLang;
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        
        // Update Button Text
        langBtn.textContent = currentLang === 'ar' ? '🇫🇷 Français' : '🇩🇿 الدارجة';

        // Update Text Content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(translations[currentLang][key]) {
                el.innerHTML = translations[currentLang][key]; // innerHTML for <strong> tags
            }
        });

        // Update Placeholders
        document.querySelectorAll('[data-i18n-ph]').forEach(el => {
            const key = el.getAttribute('data-i18n-ph');
            if(translations[currentLang][key]) {
                el.placeholder = translations[currentLang][key];
            }
        });
    });
});
