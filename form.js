import {
  readoutElements,
  updateReadyFields,
  updateToc,
  readyFields,
  getReadyCount,
} from "./readout.js";

import { showSuccessSection } from "./success.js";

export const formElements = {
  callsign: document.querySelector("#callsign"),
  email: document.querySelector("#email"),
  password: document.querySelector("#password"),
  confirmPassword: document.querySelector("#confirm-password"),
  termsAndPrivacy: document.querySelector("#terms-and-privacy"),
  submitBtn: document.querySelector(".submit-btn"),
  passwordsBtns: document.querySelectorAll(".toggle-password-btn"),
};

formElements.passwordsBtns.forEach((eyeBtn) => {
  eyeBtn.addEventListener("click", (e) => {
    let inputElement = eyeBtn.parentElement.querySelector("input");
    if (inputElement.type === "text") {
      inputElement.type = "password";
      eyeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 20 20"><path stroke="#9fadbc" stroke-linecap="square" stroke-width="1.25" d="M1.667 10s3-5.833 8.333-5.833S18.334 10 18.334 10s-3 5.833-8.334 5.833S1.667 10 1.667 10Z"/><path stroke="#9fadbc" stroke-linecap="square" stroke-width="1.25" d="m10 7.5 2.5 2.5-2.5 2.5L7.5 10z"/></svg>`;
    } else {
      inputElement.type = "text";
      eyeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 20 20"><path stroke="#bff538" stroke-linecap="square" stroke-width="1.25" d="M8.333 4.333A7.5 7.5 0 0 1 10 4.167c5.333 0 8.333 5.833 8.333 5.833a14.2 14.2 0 0 1-2 2.75M5.334 5.417C3 7 1.667 10 1.667 10s3 5.833 8.333 5.833a8 8 0 0 0 4.334-1.333M2.5 2.5l15 15"/></svg>`;
    }
  });
});

const validationRegexs = {
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  callsign: /^[a-zA-Z0-9_-]+$/,
};

const inputsValidationStatus = {
  callsign: {
    checked: false,
  },
  email: {
    checked: false,
  },
  password: {
    checked: false,
  },
  confirmPassword: {
    checked: false,
  },
  termsAndPrivacy: {
    checked: false,
  },
};

function focusOnInvalid() {
  const fieldNames = Object.keys(readyFields);
  const invalidFieldName = fieldNames.find(
    (fieldName) => !readyFields[fieldName],
  );
  if (invalidFieldName) {
    formElements[invalidFieldName].focus();
  }
}

function lockRevealedPasswords() {
  [formElements.password, formElements.confirmPassword].forEach(
    (passwordInput) => {
      const eyeBtn = passwordInput.parentElement.querySelector("button");
      if (passwordInput.type === "text") {
        passwordInput.type = "password";
        eyeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 20 20"><path stroke="#9fadbc" stroke-linecap="square" stroke-width="1.25" d="M1.667 10s3-5.833 8.333-5.833S18.334 10 18.334 10s-3 5.833-8.334 5.833S1.667 10 1.667 10Z"/><path stroke="#9fadbc" stroke-linecap="square" stroke-width="1.25" d="m10 7.5 2.5 2.5-2.5 2.5L7.5 10z"/></svg>`;
      }
    },
  );
}

function updateStrengthMeter(levels, levelScore) {
  levels.forEach((levelBar, index) => {
    if (index <= levelScore - 1) {
      // levelBar.classList.forEach((className) => {
      //   levelBar.classList.remove(className);
      // });
      switch (levelScore) {
        case 1:
          levelBar.style.backgroundColor = "hsl(4 100% 74%)";
          break;
        case 2:
          levelBar.style.backgroundColor = "hsl(40 100% 65%)";
          break;
        case 3:
        case 4:
          levelBar.style.backgroundColor = "hsl(77 90% 59%)";
          break;
      }
    } else {
      levelBar.style.backgroundColor = "hsl(211 22% 24%)";
    }
  });
}

function updateStrengthType(levelScore) {
  const strengthTypeElement = document.querySelector(".strength-type");
  switch (levelScore) {
    case 1:
      strengthTypeElement.style.color = "hsl(4 100% 74%)";
      strengthTypeElement.textContent = "weak";
      break;
    case 2:
      strengthTypeElement.style.color = "hsl(40 100% 65%)";
      strengthTypeElement.textContent = "fair";
      break;
    case 3:
      strengthTypeElement.textContent = "good";
      strengthTypeElement.style.color = "hsl(77 90% 59%)";
      break;
    case 4:
      strengthTypeElement.style.color = "hsl(77 90% 59%)";
      strengthTypeElement.textContent = "strong";
      break;
    default:
      strengthTypeElement.textContent = "";
      break;
  }
}

function validateCallsign(value, onSubmission) {
  const trimmedValue = value.trim();
  let length = trimmedValue.length;

  const errorMessages = {
    missing: "Enter a callsign",
    tooShort: "Use at least 3 characters",
    tooLong: "Use 20 characters of fewer",
    badCharacter: "Use letters, numbers, _ or - only",
  };

  const tickIconContainer =
    formElements.callsign.parentElement.parentElement.querySelector(
      ".tick-icon-container",
    );

  const errorMessageElement =
    formElements.callsign.parentElement.parentElement.querySelector(
      ".error-message",
    );

  const errorMessageContainer =
    formElements.callsign.parentElement.parentElement.querySelector(
      ".error-msg-container",
    );

  const infoMessageElement =
    formElements.callsign.parentElement.parentElement.querySelector(
      ".info-msg",
    );

  if (!length) {
    if (!onSubmission) {
      infoMessageElement.classList.remove("hidden");
      errorMessageContainer.classList.add("hidden");
      tickIconContainer.classList.add("hidden");
      updateReadyFields("callsign", false);
      formElements.callsign.style.borderColor = "hsl(210 18% 42%)";
      readoutElements.operatorIdMobTab.textContent = "Unassigned";
      readoutElements.callsignDeskTitle.textContent = "Unassigned";
      updateToc("callsign", "pending");
      return;
    }
    infoMessageElement.classList.add("hidden");
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.missing;
    readoutElements.operatorIdMobTab.textContent = "Unassigned";
    readoutElements.callsignDeskTitle.textContent = "Unassigned";
    formElements.callsign.style.borderColor = "hsl(4 100% 74%)";
    inputsValidationStatus.callsign.checked = true;
    updateReadyFields("callsign", false);
    updateToc("callsign", "missing");
    return;
  }

  if (!validationRegexs.callsign.test(trimmedValue)) {
    infoMessageElement.classList.add("hidden");
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.badCharacter;
    updateToc("callsign", "bad character");
    readoutElements.operatorIdMobTab.textContent = "Unassigned";
    readoutElements.callsignDeskTitle.textContent = "Unassigned";
    formElements.callsign.style.borderColor = "hsl(4 100% 74%)";
    tickIconContainer.classList.add("hidden");
    updateReadyFields("callsign", false);
  } else if (length < 3) {
    infoMessageElement.classList.add("hidden");
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.tooShort;
    updateToc("callsign", "too short");
    readoutElements.operatorIdMobTab.textContent = "Unassigned";
    readoutElements.callsignDeskTitle.textContent = "Unassigned";
    formElements.callsign.style.borderColor = "hsl(4 100% 74%)";
    tickIconContainer.classList.add("hidden");
    updateReadyFields("callsign", false);
  } else if (length > 20) {
    infoMessageElement.classList.add("hidden");
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.tooLong;
    updateToc("callsign", "too long");
    readoutElements.operatorIdMobTab.textContent = "Unassigned";
    readoutElements.callsignDeskTitle.textContent = "Unassigned";
    formElements.callsign.style.borderColor = "hsl(4 100% 74%)";
    tickIconContainer.classList.add("hidden");
    updateReadyFields("callsign", false);
  } else {
    infoMessageElement.classList.remove("hidden");
    errorMessageContainer.classList.add("hidden");
    tickIconContainer.classList.remove("hidden");
    updateReadyFields("callsign", true);
    formElements.callsign.style.borderColor = "hsl(210 18% 42%)";
    readoutElements.operatorIdMobTab.textContent = value;
    readoutElements.callsignDeskTitle.textContent = value;
    updateToc("callsign", "ok");
  }

  inputsValidationStatus.callsign.checked = true;
}

function validateEmail(value, onSubmission) {
  const errorMessages = {
    invalid: "Enter a valid email, like you@example.com",
    missing: "Enter an email",
  };

  const tickIconContainer =
    formElements.email.parentElement.parentElement.querySelector(
      ".tick-icon-container",
    );

  const errorMessageElement =
    formElements.email.parentElement.parentElement.querySelector(
      ".error-message",
    );

  const errorMessageContainer =
    formElements.email.parentElement.parentElement.querySelector(
      ".error-msg-container",
    );

  if (!value.length) {
    if (!onSubmission) {
      errorMessageContainer.classList.add("hidden");
      tickIconContainer.classList.add("hidden");
      updateReadyFields("email", false);
      formElements.email.style.borderColor = "hsl(210 18% 42%)";
      updateToc("email", "pending");
      return;
    }
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.missing;
    formElements.email.style.borderColor = "hsl(4 100% 74%)";
    inputsValidationStatus.email.checked = true;
    updateReadyFields("email", false);
    updateToc("email", "missing");
    return;
  }

  if (!validationRegexs.email.test(value)) {
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.invalid;
    updateToc("email", "malformed");
    tickIconContainer.classList.add("hidden");
    updateReadyFields("email", false);
    formElements.email.style.borderColor = "hsl(4 100% 74%)";
  } else {
    errorMessageContainer.classList.add("hidden");
    tickIconContainer.classList.remove("hidden");
    updateReadyFields("email", true);
    formElements.email.style.borderColor = "hsl(210 18% 42%)";
    updateToc("email", "ok");
  }

  inputsValidationStatus.email.checked = true;
}

function validatePassword(value, onSubmission) {
  let length = value.length;

  const tickIconContainer =
    formElements.password.parentElement.parentElement.querySelector(
      ".tick-icon-container",
    );

  const errorMessages = {
    missing: "Enter a password",
    tooShort: "Use at least 8 characters",
  };

  const strengthLevelRegexs = {
    lowerAndUpper: /^(?=.*[a-z])(?=.*[A-Z])/,
    hasNumber: /\d/,
    hasSymbol: /[^a-zA-Z0-9\s]/,
  };

  const errorMessageElement =
    formElements.password.parentElement.parentElement.querySelector(
      ".error-message",
    );

  const errorMessageContainer =
    formElements.password.parentElement.parentElement.querySelector(
      ".error-msg-container",
    );

  const infoMessageElement =
    formElements.password.parentElement.parentElement.querySelector(
      ".info-msg",
    );

  const passowrdStrengthContainer =
    formElements.password.parentElement.parentElement.querySelector(
      ".password-strength-container",
    );

  const strengthBars = passowrdStrengthContainer.querySelectorAll("div");

  let strengthScore = 0;

  if (!length) {
    if (!onSubmission) {
      infoMessageElement.classList.remove("hidden");
      errorMessageContainer.classList.add("hidden");
      updateStrengthMeter(strengthBars, strengthScore);
      updateStrengthType(0);
      tickIconContainer.classList.add("hidden");
      updateReadyFields("password", false);
      formElements.password.style.borderColor = "hsl(210 18% 42%)";
      updateToc("password", "pending");
      return;
    }
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.missing;
    formElements.password.style.borderColor = "hsl(4 100% 74%)";
    updateReadyFields("password", false);
    inputsValidationStatus.password.checked = true;
    updateToc("password", "missing");
    return;
  }

  if (length < 8) {
    infoMessageElement.classList.add("hidden");
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.tooShort;
    strengthScore++;
    tickIconContainer.classList.add("hidden");
    updateReadyFields("password", false);
    updateToc("password", "too short");
    formElements.password.style.borderColor = "hsl(4 100% 74%)";
  } else {
    infoMessageElement.classList.remove("hidden");
    errorMessageContainer.classList.add("hidden");
    tickIconContainer.classList.remove("hidden");
    updateReadyFields("password", true);
    updateToc("password", "ok");

    formElements.password.style.borderColor = "hsl(210 18% 42%)";
    if (length >= 8 || length >= 12) {
      strengthScore++;
    }
    if (strengthLevelRegexs.lowerAndUpper.test(value)) {
      strengthScore++;
    }
    if (strengthLevelRegexs.hasNumber.test(value)) {
      strengthScore++;
    }
    if (strengthLevelRegexs.hasSymbol.test(value)) {
      strengthScore++;
    }
  }

  inputsValidationStatus.password.checked = true;

  if (strengthScore > 4) {
    strengthScore = 4;
  }

  updateStrengthMeter(strengthBars, strengthScore);

  updateStrengthType(strengthScore);

  if (inputsValidationStatus.confirmPassword.checked) {
    validateConfirmPassword(formElements.confirmPassword.value);
  }
}

function validateConfirmPassword(value, onSubmission) {
  let length = value.length;

  const tickIconContainer =
    formElements.confirmPassword.parentElement.parentElement.querySelector(
      ".tick-icon-container",
    );

  const errorMessages = {
    missing: "Confirm the password",
    mismatch: "Passwords don't match",
  };

  const errorMessageElement =
    formElements.confirmPassword.parentElement.parentElement.querySelector(
      ".error-message",
    );

  const errorMessageContainer =
    formElements.confirmPassword.parentElement.parentElement.querySelector(
      ".error-msg-container",
    );

  if (!length) {
    if (!onSubmission) {
      errorMessageContainer.classList.add("hidden");
      tickIconContainer.classList.add("hidden");
      updateReadyFields("confirmPassword", false);
      updateToc("confirm", "pending");
      formElements.confirmPassword.style.borderColor = "hsl(210 18% 42%)";
      return;
    }
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.missing;
    formElements.confirmPassword.style.borderColor = "hsl(4 100% 74%)";
    inputsValidationStatus.confirmPassword.checked = true;
    updateReadyFields("confirmPassword", false);
    updateToc("confirm", "missing");
    return;
  }

  if (formElements.password.value !== value) {
    errorMessageContainer.classList.remove("hidden");
    errorMessageElement.textContent = errorMessages.mismatch;
    tickIconContainer.classList.add("hidden");
    updateReadyFields("confirmPassword", false);
    updateToc("confirm", "mismatch");
    formElements.confirmPassword.style.borderColor = "hsl(4 100% 74%)";
  } else {
    errorMessageContainer.classList.add("hidden");
    tickIconContainer.classList.remove("hidden");
    updateReadyFields("confirmPassword", true);
    updateToc("confirm", "ok");
    formElements.confirmPassword.style.borderColor = "hsl(210 18% 42%)";
  }

  inputsValidationStatus.confirmPassword.checked = true;
}

function validateCheckbox(value, onSubmission) {
  const errorMessageElement =
    formElements.termsAndPrivacy.parentElement.parentElement.querySelector(
      ".error-message",
    );

  const errorMessageContainer =
    formElements.termsAndPrivacy.parentElement.parentElement.querySelector(
      ".error-msg-container",
    );

  if (!value) {
    if (onSubmission) {
      errorMessageContainer.classList.remove("hidden");
      errorMessageElement.textContent = "Accept the terms to continue";
      formElements.termsAndPrivacy.style.borderColor = "hsl(4 100% 74%)";
      inputsValidationStatus.termsAndPrivacy.checked = true;
      updateToc("terms", "missing");
      updateReadyFields("termsAndPrivacy", false);
    } else {
      updateReadyFields("termsAndPrivacy", false);
      updateToc("terms", "pending");
    }
  } else {
    errorMessageContainer.classList.add("hidden");
    formElements.termsAndPrivacy.style.borderColor = "hsl(210 18% 42%)";
    updateReadyFields("termsAndPrivacy", true);
    updateToc("terms", "ok");
  }

  inputsValidationStatus.termsAndPrivacy.checked = true;
}

formElements.callsign.addEventListener("blur", (e) => {
  validateCallsign(e.target.value, false);
});

formElements.callsign.addEventListener("input", (e) => {
  if (inputsValidationStatus.callsign.checked) {
    validateCallsign(e.target.value, false);
  }
});

formElements.email.addEventListener("blur", (e) => {
  validateEmail(e.target.value);
});

formElements.email.addEventListener("input", (e) => {
  if (inputsValidationStatus.email.checked) {
    validateEmail(e.target.value);
  }
});

formElements.password.addEventListener("blur", (e) => {
  validatePassword(e.target.value);
});

formElements.password.addEventListener("input", (e) => {
  if (inputsValidationStatus.password.checked) {
    validatePassword(e.target.value);
  }
});

formElements.confirmPassword.addEventListener("blur", (e) => {
  validateConfirmPassword(e.target.value);
});

formElements.confirmPassword.addEventListener("input", (e) => {
  if (inputsValidationStatus.confirmPassword.checked) {
    validateConfirmPassword(e.target.value);
  }
});

formElements.termsAndPrivacy.addEventListener("input", (e) => {
  if (!inputsValidationStatus.termsAndPrivacy.checked) {
    validateCheckbox(e.target.checked, false);
  } else {
    validateCheckbox(e.target.checked, true);
  }
});

formElements.submitBtn.addEventListener("click", (e) => {
  e.preventDefault();
  validateCallsign(formElements.callsign.value, true);
  validateEmail(formElements.email.value, true);
  validatePassword(formElements.password.value, true);
  validateConfirmPassword(formElements.confirmPassword.value, true);
  validateCheckbox(formElements.termsAndPrivacy.checked, true);
  if (getReadyCount() === 5) {
    formElements.submitBtn.textContent = "Transmitting_";
    lockRevealedPasswords();
    setTimeout(showSuccessSection, 3000);
  } else {
    focusOnInvalid();
  }
});

// FIX ERROR:
// WHEN THE PASSOWRD IS LESS THAN 8 CHAR BUT IT HAS AN UPPER LOWER SYMBOL AND NUMBER IS STILL VALID AND THIS SHOULD'NT BE THE CASE

// Dynamic: fault codes shown on a row when its field has an error
// Missing Too short Too long Bad character Malformed Mismatch
