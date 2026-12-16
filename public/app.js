const calendar = document.querySelector(".calendar");
const eventPopup = document.getElementById("event-popup");
const popupHeader = document.getElementById("popup-header");
const popupText = document.getElementById("popup-text");
let selectedEvent = null;
let selectedDay = null;
let eventParent = null;

const eventDay = document.getElementById("event-day");
const eventMonth = document.getElementById("event-month");

const form = document.querySelector("#entry-form");
const submitPopup = document.getElementById("submit-popup");
const submitCancel = document.getElementById("submit-cancel");
const deleteButton = document.getElementById("popup-delete-button");

submitCancel.addEventListener("click", async (event) => {
  submitPopup.hidden = true;
  selectedDay.focus();
});

function eventClick() {
  const data = JSON.parse(selectedEvent.dataset.event);
  popupHeader.textContent = data.title + " " + data.month + "/" + data.day;
  popupText.textContent = data.description;

  eventParent = selectedEvent.closest(".day");

  // const pos = eventClicked.getBoundingClientRect();
  // eventPopup.style.top = pos.top + "px";
  // eventPopup.style.left = pos.left + "px";

  eventPopup.hidden = false;
  submitPopup.hidden = true;
  eventPopup.setAttribute("tabindex", "-1");
  eventPopup.focus();

  deleteButton.setAttribute("hx-delete", "/events/" + data.event_id);
  deleteButton.setAttribute("hx-target", "#" + selectedEvent.id);

  htmx.process(deleteButton);
}

function dayClick() {
  eventDay.value = Number.parseInt(selectedDay.dataset.day);
  eventMonth.value = Number.parseInt(selectedDay.dataset.month) + 1;

  const targetId = `event-list-${eventMonth.value}-${eventDay.value}`;

  form.setAttribute("hx-target", `#${targetId}`);

  submitPopup.hidden = false;
  eventPopup.hidden = true;
  submitPopup.querySelector("#event-title").focus();
}

document.addEventListener("keydown", (event) => {
  if (event.altKey && event.shiftKey && event.code === "KeyN") {
    event.preventDefault();
    if (!submitPopup.hidden) {
      submitPopup.querySelector("#event-title").focus();
    } else if (!eventPopup.hidden) {
      eventPopup.setAttribute("tabindex", "-1");
      eventPopup.focus();
    } else {
      document.querySelector(".auth-nav").setAttribute("tabindex", "-1");
      document.querySelector(".auth-nav").focus();
    }
    document.querySelector("#main-focus").focus();
  }

  if (event.key != "Enter" && event.key != " ") return;

  const target = event.target;
  const calendarArea = target.closest(".calendar");

  if (!calendarArea) return;

  const eventClicked = event.target.closest(".event");
  const dayClicked = event.target.closest(".day");

  event.preventDefault();

  if (eventClicked) {
    selectedEvent = eventClicked;

    eventClick();
  } else if (dayClicked) {
    selectedDay = dayClicked;
    dayClick();
  }
});

document.addEventListener("click", async (event) => {
  const target = event.target;
  const calendarArea = target.closest(".calendar");

  if (!calendarArea) return;

  const eventClicked = event.target.closest(".event");
  const dayClicked = event.target.closest(".day");

  if (eventClicked) {
    selectedEvent = eventClicked;
    eventClick();
  } else if (dayClicked) {
    selectedDay = dayClicked;
    dayClick();
  }
});

//FOCUS DETAILS
document.body.addEventListener("htmx:afterSwap", (event) => {
  const target = event.target;

  if (target.id.startsWith("event-list-")) {
    target.lastElementChild.focus();
  }
});

document.body.addEventListener("htmx:afterRequest", (event) => {
  if (event.detail.successful) {
    var cur_id = event.detail.elt.id;

    if (cur_id == "entry-form") {
      form.reset();
      submitPopup.hidden = true;
    }
    if (cur_id == "popup-delete-button") {
      popup.hidden = true;

      eventParent.focus();
    }

    if (cur_id == "prev-button") {
      document.getElementById("prev-button").focus();
    }
    if (cur_id == "next-button") {
      document.getElementById("next-button").focus();
    }
  }
});

const popup = document.getElementById("event-popup");

popup.addEventListener("click", async (event) => {
  const button = event.target;

  if (button.matches("#popup-edit-button")) {
    const eventName = prompt("Event name: ");

    if (eventName === null || eventName.trim() === "") return;
    selectedEvent.textContent = eventName;
    popupHeader.textContent = eventName;
    return;
  }
  if (button.matches("#popup-close-button")) {
    popup.hidden = true;
    selectedEvent.focus();
  }
});

//==============================================================

const parseButton = document.getElementById("parse-syllabus");
const syllabusText = document.getElementById("syllabus-text");
const syllabusResults = document.getElementById("syllabus-results");

let extractedEvents = [];

parseButton.addEventListener("click", async () => {
  const text = syllabusText.value.trim();

  if (!text) {
    alert("Syllabus text cannot be empty");
    return;
  }

  parseButton.disabled = true;
  parseButton.textContent = "Extracting...";

  try {
    const response = await fetch("/events/parse-syllabus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    extractedEvents = data.events;
    displayEvents(extractedEvents);
  } catch (error) {
    alert(error.message);
  }
  parseButton.disabled = false;
  parseButton.textContent = "Extract Events";
});

function displayEvents(events) {
  syllabusResults.replaceChildren();

  if (events.length === 0) {
    syllabusResults.textContent = "No events found.";
    return;
  }

  let idx = 0;
  for (const event of events) {
    const block = document.createElement("div");
    block.className = "flex gap-5 items-center border p-3 m-3";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = true;
    checkbox.dataset.index = idx;
    checkbox.style.margin = "12px";

    const title = document.createElement("div");
    title.textContent = event.title;
    title.style.margin = "12px";
    const date = document.createElement("div");
    date.className = "text-sm";
    date.textContent = `${event.month}/${event.day}/2026`;
    date.style.margin = "12px";

    block.appendChild(checkbox);
    block.appendChild(title);
    block.appendChild(date);
    syllabusResults.appendChild(block);

    idx++;
  }

  const importButton = document.createElement("button");
  importButton.textContent = "Import Selected Events";
  importButton.addEventListener("click", importEvents);
  syllabusResults.appendChild(importButton);
}

async function importEvents() {
  const checkboxes = syllabusResults.querySelectorAll("input[type='checkbox']");
  try {
    let count = 0;
    for (const checkbox of checkboxes) {
      if (checkbox.checked) {
        const idx = checkbox.dataset.index;
        const event = extractedEvents[idx];

        const response = await fetch("/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            day: event.day,
            month: event.month,
            title: event.title,
            description: event.description,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to import: ${event.title}`);
        }
        count++;
      }
    }

    alert(`Imported ${count} events!`);

    syllabusResults.replaceChildren();
    window.location.reload();
  } catch (error) {
    alert(error.message);
  }
}
