$(document).ready(function() {

    // --- Mock User Registrations Data ---
    let registeredEvents = [
        {
            id: 1,
            title: "Tech Summit 2026",
            dateStr: "2026-10-12",
            dateDisplay: "Oct 12-14, 2026",
            location: "San Francisco, CA",
            tickets: 2,
            status: "Confirmed",
            timestamp: 1699999999
        },
        {
            id: 2,
            title: "Jazz in the Park",
            dateStr: "2026-08-22",
            dateDisplay: "Aug 22, 2026",
            location: "New Orleans, LA",
            tickets: 4,
            status: "Pending",
            timestamp: 1700000000
        },
        {
            id: 3,
            title: "Global Art Expo",
            dateStr: "2026-11-20",
            dateDisplay: "Nov 20-22, 2026",
            location: "New York, NY",
            tickets: 1,
            status: "Confirmed",
            timestamp: 1710000000
        }
    ];

    // --- Tab Switching Logic ---
    $('.tab-link').on('click', function() {
        const tabId = $(this).attr('data-tab');

        // Toggle active states on nav
        $('.tab-link').removeClass('active');
        $(this).addClass('active');

        // Toggle active states on panes
        $('.tab-pane').removeClass('active');
        $('#' + tabId).addClass('active');
    });

    // --- Render logic for 'My Events' list ---
    const $listContainer = $('#registeredEventsList');
    const $noResults = $('#dashNoResults');
    const $searchInput = $('#dashSearch');
    const $sortSelect = $('#dashSort');

    function renderRegisteredEvents() {
        $listContainer.empty();
        
        let filteredEvents = [...registeredEvents];
        const term = $searchInput.val().toLowerCase();
        const sortVal = $sortSelect.val();

        // Filter
        if (term) {
            filteredEvents = filteredEvents.filter(e => e.title.toLowerCase().includes(term));
        }

        // Sort
        filteredEvents.sort((a, b) => {
            const dateA = new Date(a.dateStr).getTime();
            const dateB = new Date(b.dateStr).getTime();
            if (sortVal === 'upcoming') {
                return dateA - dateB; 
            } else {
                return dateB - dateA;
            }
        });

        // Toggle No Results
        if (filteredEvents.length === 0) {
            $noResults.removeClass('hidden');
        } else {
            $noResults.addClass('hidden');
            
            filteredEvents.forEach(event => {
                const statusClass = event.status === 'Confirmed' ? 'status-confirmed' : 'status-pending';
                
                const cardHtml = `
                    <div class="list-item-card" data-id="${event.id}">
                        <div class="list-card-body">
                            <div class="list-header">
                                <h3>${event.title}</h3>
                                <span class="status-badge ${statusClass}">${event.status}</span>
                            </div>
                            <div class="list-details">
                                <span>📅 Date: <strong>${event.dateDisplay}</strong></span>
                                <span>📍 Location: <strong>${event.location}</strong></span>
                                <span>🎟️ Tickets Qty: <strong>${event.tickets}</strong></span>
                            </div>
                            <div class="list-actions">
                                <button class="action-btn download-btn">📥 Download PDF</button>
                                <button class="action-btn calendar-btn">📅 Add to Calendar</button>
                                <button class="action-btn danger unregister-btn">❌ Unregister</button>
                            </div>
                        </div>
                    </div>
                `;
                $listContainer.append(cardHtml);
            });
        }
    }

    renderRegisteredEvents();

    // Trigger Render on Inputs
    $searchInput.on('input', function() {
        renderRegisteredEvents();
    });
    $sortSelect.on('change', function() {
        renderRegisteredEvents();
    });

    // --- Action Buttons Functionality ---
    
    // Download triggers
    $(document).on('click', '.download-btn', function() {
        // Mock PDF download visually using jQuery animations
        const $btn = $(this);
        const originalText = $btn.text();
        $btn.text('⏳ Downloading...');
        
        setTimeout(() => {
            alert("Ticket successfully exported as PDF!");
            $btn.text(originalText);
        }, 800);
    });

    // Add to Calendar triggers
    $(document).on('click', '.calendar-btn', function() {
        alert("Event .ics file generated. Imported to your local calendar!");
    });


    // --- Unregister Modal Logic ---
    const $modal = $('#confirmModalDialog');
    let targetEventIdToRemove = null;

    // Open Modal
    $(document).on('click', '.unregister-btn', function() {
        const $card = $(this).closest('.list-item-card');
        targetEventIdToRemove = $card.attr('data-id');
        
        const title = $card.find('.list-header h3').text();
        $('#modalEventName').text(title);
        
        $modal.removeClass('hidden'); // Show modal
    });

    // Close Modals
    $('#cancelModalBtn').on('click', function() {
        $modal.addClass('hidden');
        targetEventIdToRemove = null;
    });

    // Confirm Deletion
    $('#confirmUnregisterBtn').on('click', function() {
        if (targetEventIdToRemove !== null) {
            // Filter out from mock data
            registeredEvents = registeredEvents.filter(e => e.id != targetEventIdToRemove);
            
            // UI Hide
            $modal.addClass('hidden');
            
            // Rather than a harsh reload, slideUp the card natively via jQuery to remove
            $('.list-item-card[data-id="' + targetEventIdToRemove + '"]').slideUp(400, function() {
                $(this).remove();
                if (registeredEvents.length === 0 || $('#registeredEventsList .list-item-card:visible').length === 0) {
                   $noResults.removeClass('hidden'); 
                }
            });
            
            targetEventIdToRemove = null;
        }
    });

});
