$(document).ready(function() {
    // --- Mock Data ---
    const mockEvents = [
        { id: 1, title: "Tech Summit 2026", dateStr: "2026-10-12", date: "Oct 12-14, 2026", location: "San Francisco, CA", price: 299, category: "technology", imageColor: "bg-blue" },
        { id: 2, title: "Summer Music Fest", dateStr: "2026-07-04", date: "Jul 4-6, 2026", location: "Austin, TX", price: 150, category: "music", imageColor: "bg-orange" },
        { id: 3, title: "Global Art Expo", dateStr: "2026-11-20", date: "Nov 20-22, 2026", location: "New York, NY", price: 75, category: "arts", imageColor: "bg-gray" },
        { id: 4, title: "Startup Pitch Night", dateStr: "2026-09-15", date: "Sep 15, 2026", location: "Chicago, IL", price: 45, category: "business", imageColor: "bg-blue" },
        { id: 5, title: "Jazz in the Park", dateStr: "2026-08-22", date: "Aug 22, 2026", location: "New Orleans, LA", price: 20, category: "music", imageColor: "bg-orange" },
        { id: 6, title: "AI Developers Conference", dateStr: "2026-12-10", date: "Dec 10-12, 2026", location: "Seattle, WA", price: 450, category: "technology", imageColor: "bg-gray" }
    ];

    const $eventsGrid = $('#eventsGrid');
    const $noResults = $('#noResults');
    const $priceRange = $('#priceRange');
    const $priceDisplay = $('#priceDisplay');
    const $eventCountDisplay = $('#eventCountDisplay');
    const $spinner = $('#loadingSpinner');
    let displayCount = 0;

    // Build the grid once
    function initializeGrid() {
        $eventsGrid.empty();
        mockEvents.forEach(event => {
            const cardHTML = `
                <div class="event-card" data-category="${event.category}" data-price="${event.price}" data-date="${event.dateStr}">
                    <span class="category-badge">${event.category}</span>
                    <div class="card-image-bg ${event.imageColor}"></div>
                    <div class="card-content">
                        <h3>${event.title}</h3>
                        <div class="event-details">
                            <span>📅 ${event.date}</span>
                            <span>📍 ${event.location}</span>
                        </div>
                        <div class="event-price">$${event.price}</div>
                        <a href="index.html#register" class="btn btn-primary card-btn">Register Now</a>
                    </div>
                </div>
            `;
            $eventsGrid.append(cardHTML);
        });
    }

    initializeGrid();

    // Price Update Feedback
    $priceRange.on('input', function() {
        $priceDisplay.text($(this).val());
    });

    // The Unified jQuery Filter Logic
    function applyDynamicFilters() {
        $spinner.show(); // Trigger loading spinner graphic
        let visibleCount = 0;
        
        // Faked async latency for visual effect
        setTimeout(() => {
            const catChoice = $('#categoryFilter').val();
            const maxPrice = parseInt($priceRange.val(), 10);
            const dateFrom = $('#dateFrom').val();
            const dateTo = $('#dateTo').val();

            // Iterate through every event-card div natively
            $('.event-card').each(function() {
                const $card = $(this);
                const cardCat = $card.attr('data-category');
                const cardPrice = parseInt($card.attr('data-price'), 10);
                const cardDate = $card.attr('data-date');
                
                let matches = true;

                if (catChoice !== 'all' && cardCat !== catChoice) matches = false;
                if (cardPrice > maxPrice) matches = false;
                
                // standard string comparison works naturally for YYYY-MM-DD
                if (dateFrom && cardDate < dateFrom) matches = false;
                if (dateTo && cardDate > dateTo) matches = false;

                if (matches) {
                    if (!$card.is(':visible')) {
                        $card.slideDown(400); // SlideDown animation
                    }
                    visibleCount++;
                } else {
                    if ($card.is(':visible')) {
                        $card.slideUp(400); // SlideUp animation
                    }
                }
            });

            // Count Update Output
            $eventCountDisplay.text(`Showing ${visibleCount} event${visibleCount !== 1 ? 's' : ''}`);

            // Toggle No Results View
            if (visibleCount === 0) {
                // Ensure to delay no-results if slideUps are still rolling
                if(!$noResults.is(':visible')) {
                    $noResults.delay(400).slideDown(300);
                }
            } else {
                $noResults.slideUp(300);
            }

            $spinner.hide(); // Hide the spinner graphic natively
        }, 400);
    }

    // Attach Immediate Real-Time Filtering to Any Choice
    let filterDebounce;
    $('#categoryFilter, #priceRange, #dateFrom, #dateTo').on('change input', function() {
        clearTimeout(filterDebounce);
        filterDebounce = setTimeout(applyDynamicFilters, 250); // slight debounce for slider dragging
    });

    // Reset All Filters Event Logic
    $('#resetFiltersBtn, #resetFiltersMainBtn').on('click', function(e) {
        e.preventDefault();
        $('#categoryFilter').val('all');
        $priceRange.val(1000);
        $priceDisplay.text('1000');
        $('#dateFrom').val('');
        $('#dateTo').val('');
        applyDynamicFilters();
    });

    // Launch First Initializing Cycle
    applyDynamicFilters();
});
