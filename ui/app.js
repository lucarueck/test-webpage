const yesButton = document.getElementById("yesButton");
const success = document.getElementById("success");

setTimeout(() => {
  document.body.classList.add("locked");
}, 2000);

yesButton.addEventListener("click", () => {
  document.body.classList.add("celebrate");
  success.scrollIntoView({ behavior: "smooth", block: "center" });
});
