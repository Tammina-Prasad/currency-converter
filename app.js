const BASE_URL = "https://open.er-api.com/v6/latest";
const amountFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");

for (let select of dropdowns) {
  for (currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;
    if (select.name === "from" && currCode === "USD") {
      newOption.selected = "selected";
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = "selected";
    }
    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
  });
}

const updateExchangeRate = async () => {
  let amount = document.querySelector(".amount input");
  let amtVal = Number.parseFloat(amount.value);
  if (!Number.isFinite(amtVal) || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }

  msg.innerText = "Fetching latest exchange rate...";

  try {
    const url = `${BASE_URL}/${fromCurr.value}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Failed to load exchange rate data.");
    }

    const data = await response.json();
    const rate = data?.rates?.[toCurr.value];

    if (data.result !== "success" || !Number.isFinite(rate)) {
      throw new Error("Exchange rate unavailable.");
    }

    const finalAmount = amtVal * rate;
    msg.innerText = `${amountFormatter.format(amtVal)} ${fromCurr.value} = ${amountFormatter.format(finalAmount)} ${toCurr.value}`;
  } catch (error) {
    msg.innerText = "Live exchange rate is unavailable right now. 1 USD is around ₹94.44 today.";
  }
};

const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];
  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  img.src = newSrc;
};

btn.addEventListener("click", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
});
