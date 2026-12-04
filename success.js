const successElements = {
  successSection: document.querySelector(".success-section"),
  formWrapper: document.querySelector(".form-wrapper"),
};

export function showSuccessSection() {
  successElements.successSection.classList.remove("hidden");
  successElements.formWrapper.classList.add("hidden");
}
