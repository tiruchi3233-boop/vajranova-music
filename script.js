// चाँद पर क्लिक करने पर 3 सेकंड नाचने वाला एनीमेशन
const moonTrigger = document.getElementById("moonTrigger");
const moonOverlay = document.getElementById("moonOverlay");
let hideTimer;

moonTrigger.addEventListener("click", () => {
  clearTimeout(hideTimer);
  moonOverlay.classList.add("show");

  hideTimer = setTimeout(() => {
    moonOverlay.classList.remove("show");
  }, 3000);
});

// नीचे की पट्टी के बटन क्लिक करने पर सफ़ेद (Active) दिखाना
const navItems = document.querySelectorAll(".nav-item");
navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    navItems.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});
// कैटेगरी फ़िल्टर बटन (All, Music, Podcasts, Audiobooks)
const filterPills = document.querySelectorAll(".filter-pill");
filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
  });
});
