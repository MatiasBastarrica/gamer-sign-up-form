export const readoutElements = {
  callsign: document.querySelector(".callsign-toc"),
  email: document.querySelector(".email-toc"),
  password: document.querySelector(".password-toc"),
  confirm: document.querySelector(".confirm-toc"),
  terms: document.querySelector(".terms-toc"),
  extraReadoutDesk: document.querySelector(".extra-readout-desk"),
  operatorIdMobTab: document.querySelector(".operator-id-readout-mob-tab"),
  operatorIdDeskElements: document.querySelectorAll(
    ".operator-id-readout-desk",
  ),
  callsignDeskTitle: document.querySelector(".callsign-desk-title"),
};

export const readyFields = {
  callsign: false,
  email: false,
  password: false,
  confirmPassword: false,
  termsAndPrivacy: false,
};

export function getReadyCount() {
  const fieldsArr = Object.keys(readyFields);
  return fieldsArr.reduce((prev, curr) => {
    if (readyFields[curr]) {
      return prev + 1;
    }
    return prev;
  }, 0);
}

function updateReadoutDisplay() {
  const readyCount = getReadyCount();
  const readyCountElements = document.querySelectorAll(".ready-count");
  readyCountElements.forEach((readyCountElement) => {
    readyCountElement.textContent = readyCount;

    if (readyCount === 5) {
      readyCountElement.parentElement.style.color = "hsl(77 90% 59%)";
    } else {
      readyCountElement.parentElement.style.color = "hsl(211 18% 68%)";
    }
  });
}

export function updateReadyFields(fieldName, ready) {
  if (ready) {
    readyFields[fieldName] = true;
  } else {
    readyFields[fieldName] = false;
  }
  updateReadoutDisplay();
}

export function updateToc(tocType, messageType) {
  readoutElements[tocType].textContent = messageType;
  if (messageType == "ok") {
    readoutElements[tocType].style.color = "hsl(77 90% 59%)";
  } else {
    readoutElements[tocType].style.color = "hsl(4 100% 74%)";
  }
}
