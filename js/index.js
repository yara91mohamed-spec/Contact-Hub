// ================= Modal =================
const addBtn = document.getElementById("addBtn");
const contactModal = document.getElementById("contactModal");
const closeModal = document.getElementById("closeModal");

addBtn.onclick = () => {
  contactModal.style.display = "flex";
};
closeModal.onclick = () => {
  contactModal.style.display = "none";
};
window.onclick = (e) => {
  if (e.target === contactModal) {
    contactModal.style.display = "none";
  }
};

// ================= ELEMENTS =================
var contactList = document.getElementById("contactList");
var searchInput = document.getElementById("searchBox");
var totalCount = document.getElementById("totalCount");
var favCount = document.getElementById("favCount");
var emCount = document.getElementById("emCount");
var contactForm = document.getElementById("contactForm");
var nameInput = document.getElementById("name");
var phoneInput = document.getElementById("phone");
var emailInput = document.getElementById("email");
var imageInput = document.getElementById("image");
var updateImage = document.getElementById("updateImage");
var favoriteInput = document.getElementById("favorite");
var emergencyInput = document.getElementById("emergency");
var saveBtn = document.getElementById("saveBtn");
var cancelBtn = document.getElementById("cancelBtn");

var editIndex = null;
var currentContactIndex = null;

// ================= IMAGE UPLOAD =================
if (imageInput) {
  imageInput.addEventListener("change", function (event) {
    var file = event.target.files[0];
    if (file) {
      var reader = new FileReader();
      reader.onload = function (e) {
        updateImage.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

// ================= DATA =================
var usersList = [];

if (localStorage.getItem("usersList")) {
  usersList = JSON.parse(localStorage.getItem("usersList"));
}

displayContacts(usersList);
updateStats();

// ================= Error elements =================
function createError(input, message) {
  var error = document.createElement("div");
  error.className = "error-msg";
  error.innerText = message;
  input.after(error);
  return error;
}

var nameError = createError(nameInput, "Name must be at least 3 letters");
var phoneError = createError(phoneInput, "Phone must be 10-15 digits");
var emailError = createError(emailInput, "Please enter a valid email");

// ================= SEARCH =================
searchInput.addEventListener("input", function () {
  var keyword = searchInput.value.toLowerCase();

  var filteredList = usersList.filter(function (contact) {
    return (
      contact.name.toLowerCase().includes(keyword) ||
      contact.phone.includes(keyword) ||
      contact.email.toLowerCase().includes(keyword)
    );
  });

  displayContacts(filteredList);
  // updateStats();
});

// ================= SAVE =================
saveBtn.addEventListener("click", function () {
  if (!allInputsValid()) {
    alert("Please fix validation errors before saving.");
    return;
  }

  if (editIndex === null) {
    addContact();
  } else {
    sendUpdatedData();
  }
});

cancelBtn.addEventListener("click", function () {
  contactModal.style.display = "none";
  clearInputs();
});

// ================= ADD =================
function addContact() {
  var newContact = {
    name: nameInput.value,
    phone: phoneInput.value,
    email: emailInput.value,
    favorite: favoriteInput.checked,
    emergency: emergencyInput.checked,
    image: updateImage.src
  };

  usersList.push(newContact);
  localStorage.setItem("usersList", JSON.stringify(usersList));
  displayContacts(usersList);
  updateStats();
  contactModal.style.display = "none";
  clearInputs();
}

// ================= DISPLAY (CARD VIEW) =================
function displayContacts(contacts) {
  contactList.innerHTML = "";

  contacts.forEach((contact, index) => {
    var contactItem = document.createElement("div");
    contactItem.className = "contact-item";

    contactItem.innerHTML = `
      <div class="contact-card">
        <img src="${contact.image || 'default.png'}" class="contact-avatar" />

        <div class="contact-info">
          <h3>${contact.name}</h3>

          <div class="text-card">
            <p><strong>Phone:</strong> ${contact.phone}</p>
            <p><strong>Email:</strong> ${contact.email}</p>
          </div>

          <div class="tags">
            ${
              contact.emergency
                ? `<span class="tag emg">❤️ Emergency</span>`
                : contact.favorite
                ? `<span class="tag fav">⭐ Favorite</span>`
                : ``
            }
          </div>

          <div class="actions">
            <button onclick="prepareDataForUpdate(${index})">Edit</button>
            <button onclick="deleteContact(${index})">Delete</button>
          </div>
        </div>
      </div>
    `;

    contactList.appendChild(contactItem);
  });
}

// ================= STATS =================
function updateStats() {
  totalCount.innerText = usersList.length;
  favCount.innerText = usersList.filter(c => c.favorite).length;
  emCount.innerText = usersList.filter(c => c.emergency).length;
}

// ================= CLEAR INPUTS =================
function clearInputs() {
  nameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";

  nameInput.classList.remove("is-valid", "is-invalid");
  phoneInput.classList.remove("is-valid", "is-invalid");
  emailInput.classList.remove("is-valid", "is-invalid");

  favoriteInput.checked = false;
  emergencyInput.checked = false;
  updateImage.src = "";

  editIndex = null;
  currentContactIndex = null;
}

// ================= VALIDATION =================
nameInput.addEventListener("input", () => checkAllInputs(nameInput));
phoneInput.addEventListener("input", () => checkAllInputs(phoneInput));
emailInput.addEventListener("input", () => checkAllInputs(emailInput));

function checkAllInputs(input) {
  const value = input.value.trim();

  if (value === "") {
    input.classList.remove("is-valid", "is-invalid");
    return false;
  }

  const regex = {
    name: /^[a-zA-Z\s]{3,}$/,
    phone: /^\+?\d{10,15}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  };

  if (!regex[input.id]) return true;

  if (!regex[input.id].test(value)) {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    return false;
  }

  input.classList.add("is-valid");
  input.classList.remove("is-invalid");
  return true;
}

function allInputsValid() {
  return (
    nameInput.value.trim() !== "" &&
    phoneInput.value.trim() !== "" &&
    emailInput.value.trim() !== "" &&
    checkAllInputs(nameInput) &&
    checkAllInputs(phoneInput) &&
    checkAllInputs(emailInput)
  );
}

// ================= UPDATE =================
function prepareDataForUpdate(index) {
  currentContactIndex = index;
  editIndex = index;

  var contact = usersList[index];
  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  favoriteInput.checked = contact.favorite;
  emergencyInput.checked = contact.emergency;
  updateImage.src = contact.image || "";

  checkAllInputs(nameInput);
  checkAllInputs(phoneInput);
  checkAllInputs(emailInput);

  contactModal.style.display = "flex";
}

function sendUpdatedData() {
  if (currentContactIndex === null) return;

  usersList[currentContactIndex] = {
    name: nameInput.value,
    phone: phoneInput.value,
    email: emailInput.value,
    favorite: favoriteInput.checked,
    emergency: emergencyInput.checked,
    image: updateImage.src
  };

  localStorage.setItem("usersList", JSON.stringify(usersList));
  displayContacts(usersList);
  updateStats();
  contactModal.style.display = "none";
  clearInputs();
}

// ================= DELETE =================
function deleteContact(index) {
  if (!confirm("Are you sure you want to delete this contact?")) return;

  usersList.splice(index, 1);
  localStorage.setItem("usersList", JSON.stringify(usersList));
  displayContacts(usersList);
  updateStats();
}