
// Event information
const events = [
    {
        id: 1,
        name: "Technology Conference 2026",
        date: "25 December 2026",
        time: "10:00 AM",
        venue: "Mumbai Convention Centre",
        description: "Explore the latest trends in AI, technology and innovation.",
        organizer: "Tech Club",
        seats: 50
    },
    {
        id: 2,
        name: "Web Development Workshop",
        date: "28 December 2026",
        time: "11:00 AM",
        venue: "Computer Lab 2",
        description: "Learn HTML, CSS and JavaScript through practical sessions.",
        organizer: "IT Department",
        seats: 30
    },
    {
        id: 3,
        name: "Cultural Festival",
        date: "30 December 2026",
        time: "04:00 PM",
        venue: "College Auditorium",
        description: "Enjoy music, dance, performances and cultural activities.",
        organizer: "Student Council",
        seats: 100
    }
];

const eventList = document.getElementById("event-list");
const eventSelect = document.getElementById("event-select");
const form = document.getElementById("registration-form");
const message = document.getElementById("message");

// Display events
function displayEvents() {
    eventList.innerHTML = "";

    events.forEach(event => {
        const card = document.createElement("div");
        card.className = "event-card";

        const heading = document.createElement("h3");
        heading.textContent = event.name;

        const info = document.createElement("div");

        [
            `Date: ${event.date}`,
            `Time: ${event.time}`,
            `Venue: ${event.venue}`,
            `Organizer: ${event.organizer}`,
            `Available Seats: ${event.seats}`
        ].forEach(item => {
            const p = document.createElement("p");
            p.textContent = item;
            info.appendChild(p);
        });

        const button = document.createElement("button");
        button.className = "btn";
        button.textContent = "View Details";
        button.addEventListener("click", () => showDetails(event.id));

        card.append(heading, info, button);
        eventList.appendChild(card);
    });
}

// Fill event dropdown
function updateDropdown() {
    eventSelect.innerHTML = '<option value="">Choose an event</option>';

    events.forEach(event => {
        const option = document.createElement("option");
        option.value = event.id;
        option.textContent = event.name;
        eventSelect.appendChild(option);
    });
}

// Show event details
function showDetails(id) {
    const event = events.find(item => item.id === id);

    document.getElementById("event-details").innerHTML = `
        <h2>${event.name}</h2>
        <p><b>Date:</b> ${event.date}</p>
        <p><b>Time:</b> ${event.time}</p>
        <p><b>Venue:</b> ${event.venue}</p>
        <p><b>Description:</b> ${event.description}</p>
        <p><b>Organizer:</b> ${event.organizer}</p>
        <p><b>Available Seats:</b> ${event.seats}</p>
        <button class="btn" id="modal-register">Register Now</button>
    `;

    document.getElementById("event-modal").style.display = "flex";

    document.getElementById("modal-register").addEventListener("click", () => {
        if (event.seats > 0) {
            eventSelect.value = String(event.id);
            document.getElementById("event-modal").style.display = "none";
            document.getElementById("register").scrollIntoView();
        } else {
            message.textContent = "Sorry, this event is full.";
            message.className = "error";
        }
    });
}

// Close event details popup
document.getElementById("close-modal").addEventListener("click", () => {
    document.getElementById("event-modal").style.display = "none";
});

// Close popup by clicking outside
document.getElementById("event-modal").addEventListener("click", (e) => {
    if (e.target.id === "event-modal") {
        document.getElementById("event-modal").style.display = "none";
    }
});

// Registration form validation
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const college = document.getElementById("college").value.trim();
    const selectedId = Number(eventSelect.value);

    const selectedEvent = events.find(event => event.id === selectedId);

    message.className = "error";

    if (name.length < 2 || !/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
        message.textContent = "Please enter a valid name.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Please enter a valid email address.";
        return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        message.textContent = "Please enter a valid 10-digit Indian mobile number.";
        return;
    }

    if (college.length < 2) {
        message.textContent = "Please enter your college or organization.";
        return;
    }

    if (!selectedEvent) {
        message.textContent = "Please select an event.";
        return;
    }

    if (selectedEvent.seats <= 0) {
        message.textContent = "Sorry, no seats are available.";
        return;
    }

    // Complete registration
    selectedEvent.seats--;

    message.className = "success";
    message.textContent = "Registration successful! Thank you for registering.";

    form.reset();

    displayEvents();
    updateDropdown();
});

// Initial website loading
displayEvents();
updateDropdown();