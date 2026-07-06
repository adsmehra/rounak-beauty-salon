document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. NAVIGATION AND HEADER INTERACTIONS
       ========================================== */
    const mainHeader = document.querySelector('.main-header');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    // Scroll Effects: Header background shadow & Active section linking
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.55)';
            mainHeader.style.padding = '10px 0';
        } else {
            mainHeader.style.boxShadow = 'none';
            mainHeader.style.padding = '15px 0';
        }

        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // Mobile Menu Toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }


    /* ==========================================
       2. SERVICES INTERACTIVE TAB SWITCHING
       ========================================== */
    const tabBtns = document.querySelectorAll('.service-tab-btn');
    const serviceContainers = document.querySelectorAll('.services-container');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-category');
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            serviceContainers.forEach(container => {
                container.classList.remove('active');
                if (container.getAttribute('id') === `service-${category}`) {
                    container.classList.add('active');
                }
            });
        });
    });


    /* ==========================================
       3. CASCADING TREATMENT SELECTORS
       ========================================== */
    const treatmentsMap = {
        hair: [
            "Basic Cuts (Straight, U, V Cut) (Rs. 100+)",
            "Advance Cuts (Layer, Butterfly, Wolf, etc.) (Rs. 350+)",
            "Hair Wash & Blow Dry (Rs. 250)",
            "Normal Hair Spa (Rs. 650+)",
            "Advance Hair Spa (Dandruff, Frizzy, Keratin) (Rs. 1100 - 1999)",
            "Hair Smoothening (Rs. 3000+)",
            "Keratin Treatment (Rs. 3000+)",
            "Botox Treatment (Rs. 4500+)",
            "Shine Treatment (Rs. 3500)",
            "Nanoplastia (Rs. 5500+)",
            "Global Color (Rs. 2500)",
            "Root Touchup (Rs. 550)",
            "Fashion Hair Color (Rs. 3500)",
            "Highlights (Per Strip Rs. 200)"
        ],
        skin: [
            "Clean Up (Rs. 350)",
            "D Tan Clean Up (Rs. 450)",
            "Mini Facial (Rs. 650)",
            "Normal Facial (Rs. 550)",
            "Advance Facial (Rs. 1100 - 1999)",
            "Hydra Facial (Basic) (Rs. 1500)",
            "Hydra Facial (Advance) (Rs. 1800 - 3500)",
            "Ice & Fire Facial (Rs. 2100)",
            "Anti Aging Treatment (Rs. 2000 per sitting)",
            "Pigmentation Treatment (Rs. 1500 per sitting)",
            "Yellow Peel (Rs. 2000 per sitting)",
            "TCA Peel (For neck, elbow, knee) (Rs. 1000 per sitting)"
        ],
        waxing: [
            "Eyebrow Threading (Rs. 40)",
            "Eyebrow with Upper Lips, Forehead (Rs. 50)",
            "Full Hand Waxing (Rs. 350)",
            "Under arms Waxing (Rs. 100)",
            "Half Leg Waxing (Rs. 350)",
            "Full Leg Waxing (Rs. 550)",
            "Full Face Waxing (Rs. 200)",
            "Upper Lips & Chin Waxing (Rs. 80)",
            "Rica Wax (Full Hand) (Rs. 450)",
            "Korean Wax (Full Hand) (Rs. 550)",
            "Rica Full Leg Waxing (Rs. 850)",
            "Korean Full Leg Waxing (Rs. 950)"
        ],
        handfoot: [
            "Manicure (Rs. 450)",
            "Pedicure (Rs. 550)",
            "Hand Polishing (Rs. 550)",
            "Leg Polishing (Rs. 550)"
        ],
        makeup: [
            "Light Makeup (Rs. 1100)",
            "Party Makeup (Rs. 1500)",
            "Engagement Makeup (Rs. 3500)",
            "HD Makeup (Rs. 8500)",
            "Bridal Makeup (Rs. 6000 - 15000)",
            "Reception Makeup (Rs. 5000 - 15000)",
            "Silver Bridal Package (Rs. 9500)",
            "Gold Bridal Package (Rs. 15000)",
            "Diamond Bridal Package (Rs. 25000)"
        ]
    };

    const bookingTypeSelect = document.getElementById('bookingType');
    const bookingServiceSelect = document.getElementById('bookingService');

    function updateServiceDropdown(selectedType, serviceToSelect = null) {
        if (!bookingServiceSelect) return;

        // Clear existing options except placeholder
        bookingServiceSelect.innerHTML = '<option value="" disabled selected>Choose a treatment...</option>';

        if (selectedType && treatmentsMap[selectedType]) {
            treatmentsMap[selectedType].forEach(treatment => {
                const opt = document.createElement('option');
                // strip ($price) for cleaner storage value if needed, or keep complete
                opt.value = treatment;
                opt.textContent = treatment;
                bookingServiceSelect.appendChild(opt);
            });
            bookingServiceSelect.disabled = false;

            if (serviceToSelect) {
                // Find and select option
                for (let i = 0; i < bookingServiceSelect.options.length; i++) {
                    if (bookingServiceSelect.options[i].value.includes(serviceToSelect)) {
                        bookingServiceSelect.selectedIndex = i;
                        break;
                    }
                }
            }
        } else {
            bookingServiceSelect.disabled = true;
        }
    }

    if (bookingTypeSelect) {
        bookingTypeSelect.addEventListener('change', (e) => {
            updateServiceDropdown(e.target.value);
            renderTimeSlots(); // check date again
        });
    }

    // Link "Select Service" buttons to booking cascading select
    const selectServiceBtns = document.querySelectorAll('.select-service-btn');
    selectServiceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceName = btn.getAttribute('data-service');
            // Find which category it belongs to by inspecting tab-containers parent ID
            const parentContainer = btn.closest('.services-container');
            if (!parentContainer) return;

            const categoryId = parentContainer.id.replace('service-', ''); // hair, skin, waxing, handfoot, makeup

            if (bookingTypeSelect) {
                bookingTypeSelect.value = categoryId;
                updateServiceDropdown(categoryId, serviceName);

                // Scroll to booking section
                const bookingSection = document.getElementById('booking');
                if (bookingSection) {
                    bookingSection.scrollIntoView({ behavior: 'smooth' });
                }

                // Flash highlight
                bookingTypeSelect.style.borderColor = 'var(--accent-gold)';
                bookingServiceSelect.style.borderColor = 'var(--accent-gold)';
                setTimeout(() => {
                    bookingTypeSelect.style.borderColor = 'var(--border-rose)';
                    bookingServiceSelect.style.borderColor = 'var(--border-rose)';
                }, 1500);
            }
        });
    });


    /* ==========================================
       4. PORTFOLIO SHOWCASE FILTERS
       ========================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filterValue = btn.getAttribute('data-filter');
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            portfolioItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                if (filterValue === 'all' || itemCategory === filterValue) {
                    item.classList.remove('hidden');
                    item.style.animation = 'fadeIn 0.5s ease forwards';
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });


    /* ==========================================
       5. TESTIMONIALS SLIDER
       ========================================== */
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    let currentSlide = 0;
    let autoSlideInterval;

    function showSlide(index) {
        if (slides.length === 0) return;
        if (index >= slides.length) currentSlide = 0;
        else if (index < 0) currentSlide = slides.length - 1;
        else currentSlide = index;

        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            dots[i].classList.remove('active');
        });

        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    function startAutoSlide() {
        autoSlideInterval = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 5000);
    }

    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            showSlide(currentSlide - 1);
            resetAutoSlide();
        });
        nextBtn.addEventListener('click', () => {
            showSlide(currentSlide + 1);
            resetAutoSlide();
        });
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
                resetAutoSlide();
            });
        });

        showSlide(currentSlide);
        startAutoSlide();
    }


    /* ==========================================
       6. ONLINE BOOKING LOGIC (BACKEND INTEGRATION)
       ========================================== */
    const bookingDateInput = document.getElementById('bookingDate');
    const timeSlotsGrid = document.getElementById('timeSlotsGrid');
    const selectedTimeInput = document.getElementById('selectedTime');
    const appointmentForm = document.getElementById('appointmentForm');

    // Modal elements
    const confirmationModal = document.getElementById('confirmationModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const whatsappShareBtn = document.getElementById('whatsappShareBtn');

    // Details boxes inside modal
    const confService = document.getElementById('confService');
    const confDateTime = document.getElementById('confDateTime');
    const confName = document.getElementById('confName');
    const confRefCode = document.getElementById('confRefCode');
    let picker = null;
    // Initialize beautiful Flatpickr popup calendar
    if (bookingDateInput) {
        picker = flatpickr(bookingDateInput, {
            minDate: "today",
            dateFormat: "Y-m-d",
            onChange: function(selectedDates, dateStr, instance) {
                renderTimeSlots();
            }
        });
    }

    const standardSlots = [
        '09:30 AM', '10:30 AM', '11:30 AM', 
        '12:30 PM', '01:30 PM', '02:30 PM', 
        '03:30 PM', '04:30 PM', '05:30 PM', 
        '06:30 PM', '07:30 PM', '08:30 PM'
    ];

    // Fetch occupied slots from backend API and render slot grid
    async function renderTimeSlots() {
        const selectedDate = bookingDateInput.value;

        if (!selectedDate) {
            timeSlotsGrid.innerHTML = '<div class="time-slot-placeholder">Select a date to see available timings</div>';
            return;
        }

        timeSlotsGrid.innerHTML = '<div class="time-slot-placeholder"><i class="fa-solid fa-spinner fa-spin"></i> Checking slots...</div>';
        selectedTimeInput.value = ''; // Reset selected slot input

        try {
            const response = await fetch(`/api/booked-slots?date=${selectedDate}`);
            if (!response.ok) throw new Error("Failed to fetch slots");
            
            const data = await response.json();
            const bookedTimes = data.bookedSlots || [];

            timeSlotsGrid.innerHTML = '';
            standardSlots.forEach(slot => {
                const slotEl = document.createElement('div');
                slotEl.classList.add('time-slot');
                slotEl.textContent = slot;

                if (bookedTimes.includes(slot)) {
                    slotEl.classList.add('booked');
                    slotEl.title = 'Slot Already Booked';
                } else {
                    slotEl.addEventListener('click', () => {
                        document.querySelectorAll('.time-slot').forEach(el => el.classList.remove('selected'));
                        slotEl.classList.add('selected');
                        selectedTimeInput.value = slot;
                    });
                }
                timeSlotsGrid.appendChild(slotEl);
            });
        } catch (error) {
            console.error("Error loading slots:", error);
            timeSlotsGrid.innerHTML = '<div class="time-slot-placeholder" style="color: #ff6b6b;"><i class="fa-solid fa-triangle-exclamation"></i> Error loading slots. Please retry.</div>';
        }
    }



    // Submit booking form to Express Backend API
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const treatmentType = bookingTypeSelect.value;
            const treatment = bookingServiceSelect.value;
            const date = bookingDateInput.value;
            const time = selectedTimeInput.value;
            const name = document.getElementById('clientName').value;
            const phone = document.getElementById('clientPhone').value;
            const email = document.getElementById('clientEmail').value;

            if (!time) {
                alert('Please select an available time slot before booking.');
                return;
            }

            const submitBtn = document.getElementById('submitBookingBtn');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Securing appointment...';

            try {
                const response = await fetch('/api/book', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, phone, treatmentType, treatment, date, time })
                });

                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error || "Booking failed");
                }

                const booking = data.booking;

                // Populate modal details
                confService.textContent = booking.treatment;
                confDateTime.textContent = `${booking.date} at ${booking.time}`;
                confName.textContent = booking.name;
                confRefCode.textContent = booking.refCode;

                // Configure WhatsApp Share Button
                // Format details for WhatsApp Message Link
                const waMessage = `Hi Rounak Beauty Salon! I would like to confirm my appointment:
🌸 *Ref Code:* ${booking.refCode}
💆‍♀️ *Treatment:* ${booking.treatment}
📅 *Date & Time:* ${booking.date} at ${booking.time}
👤 *Client Name:* ${booking.name}
📱 *Phone:* ${booking.phone}

Looking forward to my session! ✨`;

                // Direct WhatsApp URL to the owner's number (+91 82108 06437)
                const waUrl = `https://wa.me/918210806437?text=${encodeURIComponent(waMessage)}`;
                whatsappShareBtn.href = waUrl;

                // Open modal
                confirmationModal.classList.add('active');

                // Automatically open WhatsApp in a new tab
                try {
                    window.open(waUrl, '_blank');
                } catch (e) {
                    console.warn("Popup blocker prevented automatic WhatsApp redirection. Fallback to modal button.");
                }

                // Reset form
                appointmentForm.reset();
                if (picker) {
                    picker.clear();
                }
                bookingServiceSelect.disabled = true;
                bookingServiceSelect.innerHTML = '<option value="" disabled selected>Choose treatment type first...</option>';
                renderTimeSlots();
            } catch (error) {
                alert(error.message || "An error occurred during booking. Please try again.");
                console.error("Booking submission error:", error);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Confirm Appointment';
            }
        });
    }

    if (closeModalBtn && confirmationModal) {
        closeModalBtn.addEventListener('click', () => {
            confirmationModal.classList.remove('active');
        });
    }


    /* ==========================================
       7. MANAGE APPOINTMENTS (API INTEGRATION)
       ========================================== */
    const searchPhoneInput = document.getElementById('searchPhone');
    const searchBookingBtn = document.getElementById('searchBookingBtn');
    const searchResults = document.getElementById('searchResults');

    if (searchBookingBtn && searchPhoneInput && searchResults) {
        searchBookingBtn.addEventListener('click', async () => {
            const phoneSearchVal = searchPhoneInput.value.trim();

            if (!phoneSearchVal) {
                searchResults.innerHTML = '<div style="color: red; font-size: 0.85rem;">Please enter a valid phone number.</div>';
                return;
            }

            searchResults.innerHTML = '<div class="text-muted" style="font-size: 0.85rem; padding: 10px 0;"><i class="fa-solid fa-spinner fa-spin"></i> Finding bookings...</div>';

            try {
                const response = await fetch(`/api/bookings?phone=${encodeURIComponent(phoneSearchVal)}`);
                if (!response.ok) throw new Error("Search failed");

                const bookings = await response.json();

                if (bookings.length === 0) {
                    searchResults.innerHTML = '<div class="text-muted" style="font-size: 0.85rem; padding: 10px 0;">No upcoming appointments found for this phone number.</div>';
                    return;
                }

                searchResults.innerHTML = '';
                bookings.forEach(booking => {
                    const item = document.createElement('div');
                    item.classList.add('search-result-item');
                    item.innerHTML = `
                        <div class="result-header">
                            <span>${booking.treatment}</span>
                            <span class="gold-text">${booking.refCode}</span>
                        </div>
                        <div class="result-detail">
                            <i class="fa-regular fa-calendar"></i> ${booking.date} at ${booking.time}<br>
                        </div>
                        <div class="result-actions">
                            <button class="btn btn-outline btn-sm cancel-appt-btn" data-ref="${booking.refCode}" style="border-color: rgba(220,53,69,0.3); color: #ff6b6b;">
                                Cancel Appt
                            </button>
                        </div>
                    `;
                    searchResults.appendChild(item);
                });

                // Attach API cancel click event
                document.querySelectorAll('.cancel-appt-btn').forEach(cancelBtn => {
                    cancelBtn.addEventListener('click', async () => {
                        const refToCancel = cancelBtn.getAttribute('data-ref');
                        if (confirm(`Are you sure you want to cancel appointment ${refToCancel}?`)) {
                            try {
                                const delResponse = await fetch(`/api/bookings/${refToCancel}`, { method: 'DELETE' });
                                const delData = await delResponse.json();

                                if (!delResponse.ok) throw new Error(delData.error || "Cancellation failed");

                                alert("Appointment successfully cancelled.");
                                renderTimeSlots(); // refresh slot grids if date is active
                                searchBookingBtn.click(); // re-trigger search query
                            } catch (e) {
                                alert(e.message || "Failed to cancel appointment. Please retry.");
                            }
                        }
                    });
                });
            } catch (err) {
                console.error("Search error:", err);
                searchResults.innerHTML = '<div style="color: red; font-size: 0.85rem;">Failed to fetch appointments. Please try again.</div>';
            }
        });
    }


    /* ==========================================
       8. INTERACTIVE FOOTER MAP (LEAFLET.JS)
       ========================================== */    const mapContainer = document.getElementById('salonMap');
    if (mapContainer) {
        // Moubhandar, Ghatsila, Jharkhand location coordinates
        const salonLocation = [22.5833, 86.4768];
        const map = L.map('salonMap', {
            center: salonLocation,
            zoom: 15,
            scrollWheelZoom: false
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 20
        }).addTo(map);

        const popupContent = `
            <div style="font-family: 'Inter', sans-serif; color: #fdfaf6;">
                <h4 style="font-family: 'Playfair Display', serif; font-size: 1.15rem; margin-bottom: 6px; color: #d4af37;">Rounak Beauty Salon</h4>
                <p style="font-size: 0.85rem; line-height: 1.4; color: #c9bfb8; margin: 0;">
                    Near Moubhandar Post Office, Moubhandar<br>
                    Ghatsila, Jharkhand - 832103
                </p>
                <div style="margin-top: 10px; border-top: 1px solid rgba(212,175,55,0.2); padding-top: 8px;">
                    <a href="https://maps.app.goo.gl/sUQzZRvybQo1gSo96" target="_blank" style="color: #d4af37; font-size: 0.85rem; font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 5px;">
                        <i class="fa-solid fa-directions"></i> Get Directions
                    </a>
                </div>
            </div>
        `;

        const marker = L.marker(salonLocation).addTo(map);
        marker.bindPopup(popupContent).openPopup();
    }

});
