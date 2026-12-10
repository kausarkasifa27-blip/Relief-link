    const requests = [
      { id: 1, title: "Emergency medicine kits", category: "Medical", icon: "✚", priority: "urgent", location: "Chamoli, Uttarakhand", details: "First-aid kits and essential medicines for the community shelter.", amount: "32 kits", people: "40 families", time: "8 min ago" },
      { id: 2, title: "Clean drinking water", category: "Food & water", icon: "◉", priority: "urgent", location: "Chamoli, Uttarakhand", details: "Safe drinking water needed; local supply is contaminated.", amount: "500 litres", people: "120 people", time: "21 min ago" },
      { id: 3, title: "Blankets & warm clothing", category: "Shelter", icon: "⌂", priority: "urgent", location: "Pithoragarh, Uttarakhand", details: "Temperatures are dropping at the temporary relief centre.", amount: "80 blankets", people: "56 people", time: "35 min ago" },
      { id: 4, title: "Ready-to-eat food packets", category: "Food & water", icon: "▣", priority: "high", location: "Rudraprayag, Uttarakhand", details: "Food supplies for residents unable to reach the main road.", amount: "150 packets", people: "75 families", time: "1 hour ago" },
      { id: 5, title: "Baby formula & essentials", category: "Other supplies", icon: "♡", priority: "high", location: "Chamoli, Uttarakhand", details: "Infant formula, diapers, and basic hygiene supplies.", amount: "20 care packs", people: "18 infants", time: "2 hours ago" },
      { id: 6, title: "Power banks for rescue team", category: "Other supplies", icon: "▰", priority: "medium", location: "Kullu, Himachal Pradesh", details: "Portable chargers to keep field communication devices working.", amount: "12 units", people: "3 teams", time: "3 hours ago" }
    ];
    const claimed = new Set();
    const requestList = document.getElementById("request-list");
    const searchInput = document.getElementById("search-input");
    const priorityFilter = document.getElementById("priority-filter");
    const modal = document.getElementById("request-modal");
    const toast = document.getElementById("toast");
    let toastTimer;

    function renderRequests() {
      const query = searchInput.value.trim().toLowerCase();
      const priority = priorityFilter.value;
      const visible = requests.filter((request) => {
        const matchesSearch = `${request.title} ${request.category} ${request.location} ${request.details}`.toLowerCase().includes(query);
        return matchesSearch && (priority === "all" || request.priority === priority);
      });
      if (!visible.length) {
        requestList.innerHTML = '<div class="empty-state">No matching needs. Try another search or priority.</div>';
        return;
      }
      requestList.innerHTML = visible.map((request) => {
        const priorityLabel = request.priority === "urgent" ? "Critical" : request.priority === "high" ? "High" : "Moderate";
        const isClaimed = claimed.has(request.id);
        return `<article class="request">
          <div class="need-icon ${request.priority}">${request.icon}</div>
          <div>
            <div class="request-title-row"><span class="request-title">${escapeHTML(request.title)}</span><span class="badge ${request.priority}">${priorityLabel}</span></div>
            <p class="request-desc">${escapeHTML(request.details)}</p>
            <div class="request-meta"><span>⌖ ${escapeHTML(request.location)}</span><span>▣ ${escapeHTML(request.amount)}</span><span>♧ ${escapeHTML(request.people)}</span></div>
          </div>
          <div class="request-side"><span class="time">${escapeHTML(request.time)}</span><button class="help-button" data-help="${request.id}" ${isClaimed ? "disabled" : ""}>${isClaimed ? "✓ I’m helping" : "I can help"}</button></div>
        </article>`;
      }).join("");
    }

    function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[character]);
    }

    function showToast(message) {
      toast.textContent = message;
      toast.classList.add("show");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3000);
    }

    requestList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-help]");
      if (!button) return;
      const request = requests.find((item) => item.id === Number(button.dataset.help));
      if (!request || claimed.has(request.id)) return;
      claimed.add(request.id);
      renderRequests();
      const activity = document.createElement("div");
      activity.className = "activity";
      activity.innerHTML = `<span class="activity-dot"></span><div class="activity-text"><strong>You</strong> offered to help with ${escapeHTML(request.title)} in ${escapeHTML(request.location)}<span class="activity-time">Just now</span></div>`;
      document.getElementById("activity-list").prepend(activity);
      showToast(`Thanks for stepping up. A coordinator can now follow up about ${request.title}.`);
    });

    searchInput.addEventListener("input", renderRequests);
    priorityFilter.addEventListener("change", renderRequests);
    document.getElementById("show-all").addEventListener("click", () => {
      priorityFilter.value = "all";
      searchInput.value = "";
      renderRequests();
      document.getElementById("needs").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    function openModal() {
      modal.classList.add("open");
      document.getElementById("need-title").focus();
    }
    function closeModal() {
      modal.classList.remove("open");
    }
    document.getElementById("open-request").addEventListener("click", openModal);
    document.getElementById("close-modal").addEventListener("click", closeModal);
    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });

    document.getElementById("need-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const title = String(formData.get("title")).trim();
      const location = String(formData.get("location")).trim();
      if (!title || !location) return;
      const category = String(formData.get("type"));
      const icons = { "Food & water": "◉", "Medical": "✚", "Shelter": "⌂", "Rescue": "⚑", "Other supplies": "▣" };
      requests.unshift({
        id: Date.now(),
        title,
        category,
        icon: icons[category] || "▣",
        priority: String(formData.get("priority")),
        location,
        details: String(formData.get("description")).trim() || "A local coordinator has shared this community need.",
        amount: "Details needed",
        people: "Community",
        time: "Just now"
      });
      renderRequests();
      event.currentTarget.reset();
      closeModal();
      showToast("Need shared with volunteers in this demo.");
    });

    document.getElementById("area-details").addEventListener("click", () => showToast("Area coverage is based on sample demo data."));
    document.getElementById("activity-details").addEventListener("click", () => showToast("Showing the latest volunteer activity."));
    renderRequests();
  