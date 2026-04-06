$(document).ready(function() {
    // --- Hamburger Menu Logic ---
    const $hamburger = $('#hamburger');
    const $navMenu = $('#nav-menu');

    $hamburger.on('click', function() {
        $navMenu.toggleClass('active');
    });

    // Close menu when clicking a link
    $('.nav-links a').on('click', function() {
        $navMenu.removeClass('active');
    });


    // --- jQuery Form Validation Logic ---
    const $form = $('#registrationForm');
    const $submitBtn = $('.submit-btn');
    const $feedback = $('#formFeedback');

    if ($form.length === 0) return; // Only execute if form is on page

    // Automatically load live events from backend API to populate dropdown
    async function populateEvents() {
        try {
            const response = await fetch('/api/events');
            if (response.ok) {
                const data = await response.json();
                const $select = $('#eventSelection');
                $select.empty().append('<option value="" disabled selected>-- Select an Event --</option>');
                
                if (data.events && data.events.length > 0) {
                    data.events.forEach(event => {
                        const dateText = new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                        $select.append(`<option value="${event._id}">${event.name} (${dateText}) - Max Capacity: ${event.max_capacity}</option>`);
                    });
                } else {
                    $select.append('<option value="" disabled>No events currently available</option>');
                }
            }
        } catch (err) {
            console.error('Failed to sync events from Atlas:', err);
        }
    }
    
    populateEvents();

    // Validation Rules
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // Evaluate Field
    function validateField($field) {
        let isValid = true;
        let errorMessage = '';
        const id = $field.attr('id');
        
        // Checkboxes have no .val() string equivalent to work with easily, check prop
        let val = '';
        if ($field.attr('type') !== 'checkbox') {
            val = $field.val() ? $field.val().trim() : '';
        }

        // 1. Full Name: min 3 chars
        if (id === 'fullName') {
            if (val.length < 3) {
                isValid = false;
                errorMessage = 'Name must be at least 3 characters.';
            }
        } 
        // 2. Email: regex pattern
        else if (id === 'email') {
            if (!emailRegex.test(val)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address.';
            }
        } 
        // 3. Phone: exact 10 digits
        else if (id === 'phone') {
            const digitsOnly = val.replace(/\D/g, ''); // Strip non-digit characters
            if (val.length > 0 && digitsOnly.length !== 10) {
                isValid = false;
                errorMessage = 'Phone number must be exactly 10 digits.';
            } 
            // Allow empty since phone wasn't strictly required, 
            // but if they type something it must be 10 digits.
        } 
        // 4. Event Selection: required
        else if (id === 'eventSelection') {
            if (!val) {
                isValid = false;
                errorMessage = 'Please select an event in the dropdown.';
            }
        } 
        // 5. Ticket Quantity: 1-10
        else if (id === 'ticketQuantity') {
            const num = parseInt(val, 10);
            if (isNaN(num) || num < 1 || num > 10) {
                isValid = false;
                errorMessage = 'Quantity must be between 1 and 10.';
            }
        } 
        // 6. Terms Integration
        else if (id === 'terms') {
            if (!$field.is(':checked')) {
                isValid = false;
                errorMessage = 'You must agree to the Terms and Conditions.';
            }
        }

        // UI Updates (Red/Green Borders and Error Text)
        // Find container depending on if it's in a grid .col or raw .form-group
        const $container = $field.closest('.col').length ? $field.closest('.col') : $field.closest('.form-group, .checkbox-group');
        const $errorSpan = $container.find('.error-message');

        if (isValid) {
            $container.removeClass('invalid');
            // If empty and optional (like phone), don't trigger green success border
            if (val === '' && id === 'phone') {
                $container.removeClass('valid');
            } else {
                $container.addClass('valid');
            }
            $errorSpan.hide();
        } else {
            $container.removeClass('valid').addClass('invalid');
            if (errorMessage) {
                $errorSpan.text(errorMessage).show();
            }
        }

        return isValid;
    }

    function checkOverallValidity() {
        let allValid = true;

        const nameVal = $('#fullName').val() || '';
        if (nameVal.trim().length < 3) allValid = false;

        const emailVal = $('#email').val() || '';
        if (!emailRegex.test(emailVal.trim())) allValid = false;

        const phoneVal = $('#phone').val() || '';
        if (phoneVal.trim().length > 0 && phoneVal.replace(/\D/g, '').length !== 10) allValid = false;

        if (!$('#eventSelection').val()) allValid = false;

        const tixVal = parseInt($('#ticketQuantity').val(), 10);
        if (isNaN(tixVal) || tixVal < 1 || tixVal > 10) allValid = false;

        if (!$('#terms').is(':checked')) allValid = false;

        // Toggle button disable/opacity styling
        if (allValid) {
            $submitBtn.prop('disabled', false).css({ opacity: 1, cursor: 'pointer' });
        } else {
            $submitBtn.prop('disabled', true).css({ opacity: 0.5, cursor: 'not-allowed' });
        }
    }

    // Attach events using jQuery 'on' syntax for real-time + blur checks
    $('#fullName, #email, #phone, #ticketQuantity').on('input blur', function() {
        validateField($(this));
        checkOverallValidity();
    });

    $('#eventSelection, #terms').on('change blur', function() {
        validateField($(this));
        checkOverallValidity();
    });

    // Run initially strictly to disable submission button
    checkOverallValidity();

    // Final Form Submission
    $form.on('submit', async function(e) {
        e.preventDefault();
        
        // Extra fail-safe
        checkOverallValidity();
        if ($submitBtn.prop('disabled')) return;

        $submitBtn.text('Connecting to MongoDB Atlas...').prop('disabled', true);

        try {
            // 1. Establish the user identity in Atlas
            const userData = {
                name: $('#fullName').val(),
                email: $('#email').val(),
                phone: $('#phone').val(),
                password: 'Password123!' // Defaulting for simple demo UX
            };

            let token = '';
            const userRes = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            const userJson = await userRes.json();
            
            // If they registered previously, just fetch a token via login
            if (userRes.status === 409) {
                const loginRes = await fetch('/api/auth/login', {
                     method: 'POST',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({ email: userData.email, password: userData.password })
                });
                const loginJson = await loginRes.json();
                
                if (!loginRes.ok) {
                    throw new Error(loginJson.message || "Login to existing footprint failed.");
                }
                token = loginJson.token;
            } else if (userRes.ok) {
                token = userJson.token;
            } else {
                throw new Error(userJson.message || "Failed to establish user footprint.");
            }

            if (!token) throw new Error("Failed to retrieve authorization token securely.");

            // 2. Transmit Registration Binding into Atlas
            const regData = {
                event_id: $('#eventSelection').val(),
                ticket_quantity: parseInt($('#ticketQuantity').val(), 10)
            };

            const regRes = await fetch('/api/registrations', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(regData)
            });

            if (!regRes.ok) {
                const regErr = await regRes.json();
                throw new Error(regErr.message || "Registration binding failed.");
            }

            // Successfully bounced to Atlas and back
            $feedback.removeClass('hidden').addClass('success').text("Atlas Sync: Registration completed successfully and saved to cloud!");
            $submitBtn.text('Complete Registration');

        } catch (error) {
            console.error(error);
            alert("Database Error: " + error.message);
            $submitBtn.text('Complete Registration').prop('disabled', false);
        }
    });

});
