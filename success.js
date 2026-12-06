import { formElements } from "./form.js";
import { readoutElements } from "./readout.js";

const successElements = {
  successSection: document.querySelector(".success-section"),
  formWrapper: document.querySelector(".form-wrapper"),
  successSectionBtn: document.querySelector(".success-btn"),
  callsignFormSection: document.querySelector(".callsign-success-form-section"),
};

export function showSuccessSection() {
  successElements.successSection.classList.remove("hidden");
  successElements.formWrapper.classList.add("hidden");
  successElements.callsignFormSection.textContent = formElements.callsign.value;
  readoutElements.operatorIdMobTab.textContent = "Provisioned";
  [
    readoutElements.callsign,
    readoutElements.email,
    readoutElements.password,
    readoutElements.confirm,
    readoutElements.terms,
  ].forEach((tocElement) => {
    tocElement.textContent = "Locked";
    tocElement.style.color = "hsl(211 18% 68%)";
  });
  readoutElements.operatorIdDeskElements.forEach((operatorIdDesk) => {
    operatorIdDesk.innerHTML = `
  <span>Provisioned</span>
  `;
    operatorIdDesk.style.color = "hsl(77 90% 59%)";
  });
}

function showLogInSection() {
  successElements.successSection.classList.add("hidden");
  successElements.formWrapper.classList.remove("hidden");
  window.location.reload();
}

successElements.successSectionBtn.addEventListener("click", (e) => {
  showLogInSection();
});
