let allChannels;

/* ===== XSS Prevention Helpers ===== */
/* sanitizeText: strips any HTML tags from a string using DOMPurify (loaded via CDN as defense-in-depth).
   The primary XSS protection is using textContent/createElement instead of innerHTML throughout. */
function sanitizeText(str) {
    if (typeof str !== 'string') return '';
    if (typeof DOMPurify !== 'undefined') return DOMPurify.sanitize(str, { ALLOWED_TAGS: [] });
    /* Fallback if DOMPurify CDN failed to load */
    var el = document.createElement('span');
    el.textContent = str;
    return el.textContent;
}

function setPreviewContent(previewEl, imgSrc, channelName) {
    previewEl.replaceChildren();
    if (imgSrc) {
        var img = document.createElement('img');
        img.src = imgSrc;
        img.alt = 'Channel avatar';
        previewEl.appendChild(img);
    }
    var nameSpan = document.createElement('span');
    nameSpan.className = 'preview-name';
    nameSpan.textContent = channelName;
    previewEl.appendChild(nameSpan);
}

function setPreviewPlaceholder(previewEl, text) {
    previewEl.replaceChildren();
    var span = document.createElement('span');
    span.className = 'preview-placeholder';
    span.textContent = text;
    previewEl.appendChild(span);
}

window.onload = function(){
    // Remove channels that user has deleted
    let removed = JSON.parse(localStorage.getItem("removedChannels") || "[]");
    removed.forEach(id => {
        let el = document.querySelector(`.channel[data-id="${id}"]`);
        if(el) el.remove();
    });

    // Load user-added custom channels
    let customChannels = JSON.parse(localStorage.getItem("customChannels") || "[]");
    customChannels.forEach(ch => {
        let grids = document.querySelectorAll(".grid");
        let categories = document.querySelectorAll(".category-title");
        let targetGrid = null;
        categories.forEach((title, idx) => {
            if(title.textContent.toLowerCase().includes(ch.categoryKey)){
                targetGrid = grids[idx];
            }
        });
        if(targetGrid && !document.querySelector(`.channel[data-id="${ch.id}"]`)){
            let card = createChannelCard(ch.id, ch.name, ch.url, ch.img, ch.category);
            targetGrid.appendChild(card);
        }
    });

    // Add remove buttons to ALL channel cards
    document.querySelectorAll(".channel").forEach(c => {
        if(!c.querySelector(".remove-btn")){
            let btn = document.createElement("button");
            btn.className = "remove-btn";
            btn.textContent = "×";
            btn.title = "Remove channel";
            btn.onclick = function(e){
                e.preventDefault();
                e.stopPropagation();
                removeChannel(c.dataset.id);
            };
            c.appendChild(btn);
        }
    });

    allChannels = document.querySelectorAll(".channel");

    // Load and visually reflect saved favorites on page load
    let favs = JSON.parse(localStorage.getItem("favs") || "[]");
    allChannels.forEach(c => {
        let star = c.querySelector(".star");
        if(favs.includes(c.dataset.id)){
            star.textContent = "⭐";
        } else {
            star.textContent = "☆";
        }
    });

    // Load recent list
    let recent = JSON.parse(localStorage.getItem("recent") || "[]");
    document.getElementById("recentList").innerText = recent.join(", ") || "None";

    // Update stats panel counters
    updateStats();

    // Load saved accent color
    loadAccentColor();

    // Load theme: saved preference > system preference > dark default
    let savedTheme = localStorage.getItem("theme");
    let prefersLight = window.matchMedia("(prefers-color-scheme: light)");

    if(savedTheme === "light" || (!savedTheme && prefersLight.matches)){
        document.body.classList.add("light");
        document.getElementById("themeToggle").textContent = "☀️";
    } else if(!savedTheme){
        document.getElementById("themeToggle").textContent = "🌙";
    } else if(savedTheme === "dark"){
        document.getElementById("themeToggle").textContent = "🌙";
    }

    // Listen for system theme changes (only if user hasn't manually chosen)
    prefersLight.addEventListener("change", function(e){
        if(!localStorage.getItem("theme")){
            if(e.matches){
                document.body.classList.add("light");
                document.getElementById("themeToggle").textContent = "☀️";
            } else {
                document.body.classList.remove("light");
                document.getElementById("themeToggle").textContent = "🌙";
            }
        }
    });

    // Search listener — filters channels by name AND category
    document.getElementById("search").addEventListener("input", function(){
        let val = this.value.toLowerCase();
        allChannels.forEach(c => {
            let matchName = c.dataset.name.includes(val);
            let matchCat = c.dataset.category && c.dataset.category.includes(val);
            if(val === "" || matchName || matchCat){
                c.classList.remove("hidden");
            } else {
                c.classList.add("hidden");
            }
        });
    });

    // Load custom categories before channels
    loadCustomCategories();

    // Initialize drag-and-drop (runs after custom channels are loaded)
    initDragAndDrop();
    loadChannelOrder();

};

// HOME
function showAll(){
    document.getElementById("search").value = "";
    allChannels.forEach(c => c.classList.remove("hidden"));
}

// FAVORITES — toggle star and save
function toggleFav(id){
    let favs = JSON.parse(localStorage.getItem("favs") || "[]");
    let channel = document.querySelector(`.channel[data-id="${id}"]`);
    let star = channel.querySelector(".star");

    if(favs.includes(id)){
        favs = favs.filter(f => f !== id);
        star.textContent = "☆";
    } else {
        favs.push(id);
        star.textContent = "⭐";
    }

    localStorage.setItem("favs", JSON.stringify(favs));
    updateStats();
}

// FAVORITES — filter view
function showFavs(){
    let favs = JSON.parse(localStorage.getItem("favs") || "[]");
    allChannels.forEach(c => {
        if(favs.includes(c.dataset.id)){
            c.classList.remove("hidden");
        } else {
            c.classList.add("hidden");
        }
    });
}

// RECENT — track watched channels
function watch(name){
    let recent = JSON.parse(localStorage.getItem("recent") || "[]");
    // Remove duplicate if already in list, then add to front
    recent = recent.filter(r => r !== name);
    recent.unshift(name);
    recent = recent.slice(0, 5);
    localStorage.setItem("recent", JSON.stringify(recent));
    document.getElementById("recentList").innerText = recent.join(", ");
    updateStats();
}

// Show recently watched channels
function showRecent(){
    let recent = JSON.parse(localStorage.getItem("recent") || "[]");
    if(recent.length === 0){
        alert("No recently watched channels yet.");
        return;
    }
    // Map names to data-id values
    let nameToId = {};
    allChannels.forEach(c => {
        let name = c.querySelector(".channel-name").textContent.trim();
        nameToId[name] = c.dataset.id;
    });
    let recentIds = recent.map(n => nameToId[n]).filter(Boolean);
    allChannels.forEach(c => {
        if(recentIds.includes(c.dataset.id)){
            c.classList.remove("hidden");
        } else {
            c.classList.add("hidden");
        }
    });
}

// STATS PANEL — update counters
function updateStats(){
    let favs = JSON.parse(localStorage.getItem("favs") || "[]");
    let recent = JSON.parse(localStorage.getItem("recent") || "[]");
    let categories = document.querySelectorAll(".category").length;
    document.getElementById("totalChannels").textContent = allChannels.length;
    document.getElementById("totalFavs").textContent = favs.length;
    document.getElementById("totalRecent").textContent = recent.length;
    document.getElementById("totalCategories").textContent = categories;
}

// DRAG AND DROP — reorder channels within grids
let draggedChannel = null;

function initDragAndDrop(){
    let handles = document.querySelectorAll(".drag-handle");
    handles.forEach(handle => {
        let channel = handle.closest(".channel");

        // Only the handle initiates drag
        handle.addEventListener("mousedown", function(){
            channel.setAttribute("draggable", "true");
        });

        // Clean up draggable if no drag happened
        handle.addEventListener("mouseup", function(){
            if(!channel.classList.contains("dragging")){
                channel.removeAttribute("draggable");
            }
        });

        channel.addEventListener("dragstart", function(e){
            handleDragStart.call(this, e);
        });
        channel.addEventListener("dragend", function(){
            handleDragEnd.call(this);
            channel.removeAttribute("draggable");
        });
        channel.addEventListener("dragover", handleDragOver);
        channel.addEventListener("dragenter", function(e){
            handleDragEnter.call(this, e);
        });
        channel.addEventListener("dragleave", handleDragLeave);
        channel.addEventListener("drop", function(e){
            handleDrop.call(this, e);
        });
    });
}

function handleDragStart(e){
    draggedChannel = this;
    this.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", this.dataset.id);
}

function handleDragEnd(){
    this.classList.remove("dragging");
    // Remove all drag-over indicators
    document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
    draggedChannel = null;
}

function handleDragOver(e){
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
}

function handleDragEnter(e){
    e.preventDefault();
    if(this !== draggedChannel){
        this.classList.add("drag-over");
    }
}

function handleDragLeave(){
    this.classList.remove("drag-over");
}

function handleDrop(e){
    e.preventDefault();
    this.classList.remove("drag-over");

    if(draggedChannel && draggedChannel !== this){
        let grid = this.parentNode;
        let channels = Array.from(grid.querySelectorAll(".channel"));
        let draggedIdx = channels.indexOf(draggedChannel);
        let targetIdx = channels.indexOf(this);

        if(draggedIdx < targetIdx){
            grid.insertBefore(draggedChannel, this.nextSibling);
        } else {
            grid.insertBefore(draggedChannel, this);
        }

        // Save new order
        saveChannelOrder();
    }
}

function saveChannelOrder(){
    let grids = document.querySelectorAll(".grid");
    let order = {};
    grids.forEach((grid, idx) => {
        let channels = grid.querySelectorAll(".channel");
        order["grid_" + idx] = Array.from(channels).map(c => c.dataset.id);
    });
    localStorage.setItem("channelOrder", JSON.stringify(order));
}

function loadChannelOrder(){
    let saved = localStorage.getItem("channelOrder");
    if(!saved) return;

    let order = JSON.parse(saved);
    let grids = document.querySelectorAll(".grid");

    grids.forEach((grid, idx) => {
        let key = "grid_" + idx;
        if(!order[key]) return;

        let channelMap = {};
        grid.querySelectorAll(".channel").forEach(c => {
            channelMap[c.dataset.id] = c;
        });

        order[key].forEach(id => {
            if(channelMap[id]){
                grid.appendChild(channelMap[id]);
            }
        });
    });
}

// Mobile menu toggle
function toggleMenu(){
    let sidebar = document.querySelector(".sidebar");
    let overlay = document.querySelector(".sidebar-overlay");
    sidebar.classList.toggle("open");
    overlay.classList.toggle("active");
}

// ========== COLOR PICKER ==========
var accentPresets = [
    { name: "Red", color: "#ff0000" },
    { name: "Crimson", color: "#dc143c" },
    { name: "Orange", color: "#ff6600" },
    { name: "Amber", color: "#ffaa00" },
    { name: "Yellow", color: "#ffcc00" },
    { name: "Lime", color: "#88cc00" },
    { name: "Green", color: "#00cc44" },
    { name: "Teal", color: "#00bbaa" },
    { name: "Cyan", color: "#00cccc" },
    { name: "Sky", color: "#0099ff" },
    { name: "Blue", color: "#2962ff" },
    { name: "Indigo", color: "#5533ff" },
    { name: "Purple", color: "#9933cc" },
    { name: "Pink", color: "#ff3399" },
    { name: "Rose", color: "#ff3366" }
];

function openColorPickerModal(){
    document.getElementById("colorPickerModal").classList.add("active");
    renderColorGrid();
}

function closeColorPickerModal(){
    document.getElementById("colorPickerModal").classList.remove("active");
}

function renderColorGrid(){
    var grid = document.getElementById("colorGrid");
    var current = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    var customInput = document.getElementById("customColor");

    grid.replaceChildren();

    accentPresets.forEach(function(p){
        var swatch = document.createElement("div");
        swatch.className = "color-swatch";
        swatch.style.background = p.color;
        swatch.title = p.name;
        if(current.toLowerCase() === p.color.toLowerCase()){
            swatch.classList.add("active");
            customInput.value = p.color;
        }
        swatch.onclick = function(){
            setAccentColor(p.color);
            renderColorGrid();
        };
        grid.appendChild(swatch);
    });

    // Check if current color matches a custom color
    var isPreset = accentPresets.some(function(p){ return p.color.toLowerCase() === current.toLowerCase(); });
    if(!isPreset){
        customInput.value = current;
    }
}

function setAccentColor(color){
    document.documentElement.style.setProperty("--accent", color);
    localStorage.setItem("accentColor", color);
}

function resetAccentColor(){
    document.documentElement.style.removeProperty("--accent");
    localStorage.removeItem("accentColor");
    renderColorGrid();
}

function loadAccentColor(){
    var saved = localStorage.getItem("accentColor");
    if(saved){
        setAccentColor(saved);
    }
}

// Listen for custom color input change
document.getElementById("customColor").addEventListener("input", function(){
    setAccentColor(this.value);
    renderColorGrid();
});

// Light/dark theme toggle — saves to localStorage
function toggleTheme(){
    document.body.classList.toggle("light");
    let isLight = document.body.classList.contains("light");
    document.getElementById("themeToggle").textContent = isLight ? "☀️" : "🌙";
    localStorage.setItem("theme", isLight ? "light" : "dark");
}

// ========== ADD CHANNEL MODAL ==========
let previewData = null;
let fetchTimeout = null;

function openAddModal(){
    document.getElementById("addChannelModal").classList.add("active");
    document.getElementById("channelUrl").value = "";
    document.getElementById("modalError").classList.remove("show");
    setPreviewPlaceholder(document.getElementById("modalPreview"), 'Paste a URL above to preview');
    document.getElementById("modalLoading").classList.remove("show");
    document.getElementById("addChannelBtn").disabled = true;
    previewData = null;

    // Populate category dropdown
    let select = document.getElementById("channelCategory");
    select.replaceChildren();
    var defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent = "\u2014 Select category \u2014";
    select.appendChild(defaultOpt);
    document.querySelectorAll(".category-title").forEach(title => {
        let text = title.textContent.trim();
        let key = text.toLowerCase().replace(/^[^a-z]+/, '').trim();
        let opt = document.createElement("option");
        opt.value = key;
        opt.textContent = text;
        select.appendChild(opt);
    });
    select.value = "";

    // Debounced auto-fetch on URL input
    let urlInput = document.getElementById("channelUrl");
    urlInput.oninput = function(){
        clearTimeout(fetchTimeout);
        let url = this.value.trim();
        if(!url) {
            setPreviewPlaceholder(document.getElementById("modalPreview"), 'Paste a URL above to preview');
            document.getElementById("modalError").classList.remove("show");
            document.getElementById("modalLoading").classList.remove("show");
            document.getElementById("addChannelBtn").disabled = true;
            previewData = null;
            return;
        }
        fetchTimeout = setTimeout(function(){ fetchChannelInfo(url); }, 800);
    };

    // Update add button state when category changes
    document.getElementById("channelCategory").onchange = function(){
        updateAddBtn();
    };
}

function closeAddModal(){
    document.getElementById("addChannelModal").classList.remove("active");
    clearTimeout(fetchTimeout);
}

function updateAddBtn(){
    let hasPreview = previewData !== null;
    let hasCategory = document.getElementById("channelCategory").value !== "";
    document.getElementById("addChannelBtn").disabled = !(hasPreview && hasCategory);
}

function extractHandle(url){
    let match = url.match(/youtube\.com\/(@[\w.-]+)/);
    return match ? match[1] : null;
}

async function fetchChannelInfo(url){
    let handle = extractHandle(url);
    if(!handle){
        showError("Invalid YouTube URL. Use format: https://www.youtube.com/@channelname");
        return;
    }

    let loading = document.getElementById("modalLoading");
    let preview = document.getElementById("modalPreview");
    let error = document.getElementById("modalError");

    loading.classList.add("show");
    error.classList.remove("show");
    setPreviewPlaceholder(preview, 'Fetching...');
    previewData = null;
    updateAddBtn();

    let ytUrl = "https://www.youtube.com/" + handle;
    let html = null;

    // Try multiple CORS proxies as fallbacks
    let proxies = [
        "https://api.allorigins.win/raw?url=" + encodeURIComponent(ytUrl),
        "https://corsproxy.io/?" + encodeURIComponent(ytUrl),
        "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(ytUrl)
    ];

    for(let i = 0; i < proxies.length; i++){
        try {
            let controller = new AbortController();
            let timer = setTimeout(function(){ controller.abort(); }, 8000);
            let resp = await fetch(proxies[i], { signal: controller.signal });
            clearTimeout(timer);
            if(resp.ok){
                html = await resp.text();
                if(html && html.length > 1000) break;
                html = null;
            }
        } catch(e){
            // Try next proxy
        }
    }

    if(!html){
        // All proxies failed — show manual entry fallback
        loading.classList.remove("show");
        showManualFallback(handle, ytUrl);
        return;
    }

    try {
        // Extract channel name from <title>
        let titleMatch = html.match(/<title>([^<]+)<\/title>/);
        let channelName = titleMatch ? titleMatch[1].replace(/ - YouTube$/, "").trim() : handle.replace(/^@/, "");

        // Extract avatar image
        let imgSrc = "";
        let yt3Match = html.match(/"avatarThumbnailUrl"\s*:\s*"(https:\/\/yt3\.googleusercontent\.com[^"]+)"/);
        if(yt3Match) {
            imgSrc = yt3Match[1];
        } else {
            let imgMatch = html.match(/<img[^>]+src=\"(https:\/\/yt3\.googleusercontent\.com[^\"]+)\"[^>]*>/);
            if(imgMatch) {
                imgSrc = imgMatch[1];
            }
        }

        if(!imgSrc){
            showManualFallback(handle, ytUrl);
            return;
        }

        // Normalize image size
        if(!imgSrc.includes("=s")){
            imgSrc += "=s160-c-k-c0x00ffffff-no-rj";
        } else {
            imgSrc = imgSrc.replace(/=s\d+.*$/, "=s160-c-k-c0x00ffffff-no-rj");
        }

        previewData = {
            name: channelName,
            img: imgSrc,
            url: ytUrl
        };

        setPreviewContent(preview, imgSrc, sanitizeText(channelName));

        loading.classList.remove("show");
        updateAddBtn();
    } catch(err){
        loading.classList.remove("show");
        showManualFallback(handle, ytUrl);
    }
}

function showManualFallback(handle, ytUrl){
    let preview = document.getElementById("modalPreview");
    let channelName = sanitizeText(handle.replace(/^@/, ""));
    preview.replaceChildren();

    let wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;text-align:left;";

    let hint = document.createElement("p");
    hint.style.cssText = "margin:0 0 10px;font-size:13px;opacity:0.7;";
    hint.textContent = "Could not auto-fetch. Enter details manually:";
    wrap.appendChild(hint);

    let nameLabel = document.createElement("label");
    nameLabel.style.cssText = "display:block;margin:6px 0 3px;font-size:13px;";
    nameLabel.textContent = "Channel name";
    wrap.appendChild(nameLabel);

    let nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.id = "manualName";
    nameInput.value = channelName;
    nameInput.style.cssText = "width:100%;padding:8px;border-radius:6px;border:1px solid #444;background:var(--bg);color:var(--text);box-sizing:border-box;font-size:13px;";
    wrap.appendChild(nameInput);

    let imgLabel = document.createElement("label");
    imgLabel.style.cssText = "display:block;margin:8px 0 3px;font-size:13px;";
    imgLabel.textContent = "Image URL (right-click profile pic \u2192 Copy image address)";
    wrap.appendChild(imgLabel);

    let imgInput = document.createElement("input");
    imgInput.type = "text";
    imgInput.id = "manualImg";
    imgInput.placeholder = "https://yt3.googleusercontent.com/...";
    imgInput.style.cssText = "width:100%;padding:8px;border-radius:6px;border:1px solid #444;background:var(--bg);color:var(--text);box-sizing:border-box;font-size:13px;";
    wrap.appendChild(imgInput);

    let applyBtn = document.createElement("button");
    applyBtn.id = "manualApplyBtn";
    applyBtn.style.cssText = "margin-top:10px;padding:8px 16px;border-radius:6px;border:none;background:var(--accent);color:#fff;cursor:pointer;font-size:13px;";
    applyBtn.textContent = "Apply";
    wrap.appendChild(applyBtn);

    preview.appendChild(wrap);

    document.getElementById("manualApplyBtn").onclick = function(){
        applyManualEntry(ytUrl);
    };

    document.getElementById("modalLoading").classList.remove("show");
    document.getElementById("modalError").classList.remove("show");
}

function applyManualEntry(ytUrl){
    let name = document.getElementById("manualName").value.trim();
    let img = document.getElementById("manualImg").value.trim();

    if(!name){
        showError("Please enter a channel name.");
        return;
    }
    if(!img){
        showError("Please enter an image URL.");
        return;
    }

    // Normalize image size
    if(img.includes("yt3.googleusercontent.com")){
        if(!img.includes("=s")){
            img += "=s160-c-k-c0x00ffffff-no-rj";
        } else {
            img = img.replace(/=s\d+.*$/, "=s160-c-k-c0x00ffffff-no-rj");
        }
    }

    previewData = { name: name, img: img, url: ytUrl };

    let preview = document.getElementById("modalPreview");
    setPreviewContent(preview, img, sanitizeText(name));

    document.getElementById("modalError").classList.remove("show");
    updateAddBtn();
}

function showError(msg){
    let el = document.getElementById("modalError");
    el.textContent = msg;
    el.classList.add("show");
}

function addChannelFromModal(){
    if(!previewData) return;
    let categoryKey = document.getElementById("channelCategory").value;
    if(!categoryKey) return;

    let id = "custom-" + previewData.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    let category = categoryKey;

    // Find target grid
    let grids = document.querySelectorAll(".grid");
    let categories = document.querySelectorAll(".category-title");
    let targetGrid = null;
    categories.forEach((title, idx) => {
        if(title.textContent.toLowerCase().includes(categoryKey)){
            targetGrid = grids[idx];
        }
    });

    if(!targetGrid){
        showError("Could not find the selected category.");
        return;
    }

    // Check for duplicate
    if(document.querySelector('.channel[data-id="' + id + '"]')){
        showError("This channel already exists in the dashboard!");
        return;
    }

    // Create and add card
    let card = createChannelCard(id, previewData.name, previewData.url, previewData.img, category);
    targetGrid.appendChild(card);

    // Save to localStorage
    let customChannels = JSON.parse(localStorage.getItem("customChannels") || "[]");
    customChannels.push({ id: id, name: previewData.name, url: previewData.url, img: previewData.img, category: category, categoryKey: categoryKey });
    localStorage.setItem("customChannels", JSON.stringify(customChannels));

    // Refresh
    allChannels = document.querySelectorAll(".channel");
    initDragAndDrop();
    updateStats();
    closeAddModal();
}

function createChannelCard(id, name, url, img, category){
    let card = document.createElement("div");
    card.className = "channel";
    card.dataset.name = name.toLowerCase();
    card.dataset.id = id;
    card.dataset.category = category;

    /* Build card using safe DOM methods (no innerHTML with user data) */
    let dragHandle = document.createElement("div");
    dragHandle.className = "drag-handle";
    dragHandle.textContent = "⠿";
    card.appendChild(dragHandle);

    let removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.title = "Remove channel";
    removeBtn.setAttribute("aria-label", "Remove channel");
    removeBtn.textContent = "×";
    removeBtn.onclick = function(e){
        e.preventDefault();
        e.stopPropagation();
        removeChannel(id);
    };
    card.appendChild(removeBtn);

    let starEl = document.createElement("div");
    starEl.className = "star";
    starEl.textContent = "☆";
    starEl.onclick = function(e){
        e.stopPropagation();
        toggleFav(id);
    };
    card.appendChild(starEl);

    let link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.onclick = function(){ watch(name); };

    let imgEl = document.createElement("img");
    imgEl.src = img;
    imgEl.alt = "YouTube profile image";
    link.appendChild(imgEl);

    let nameEl = document.createElement("div");
    nameEl.className = "channel-name";
    nameEl.textContent = name;
    link.appendChild(nameEl);

    card.appendChild(link);
    return card;
}

// ========== REMOVE CHANNEL ==========
function removeChannel(id){
    let channel = document.querySelector('.channel[data-id="' + id + '"]');
    if(!channel) return;

    let name = channel.querySelector(".channel-name").textContent.trim();
    if(!confirm('Remove "' + name + '" from dashboard?')) return;

    channel.remove();

    // Save to removed list (for built-in channels)
    if(!id.startsWith("custom-")){
        let removed = JSON.parse(localStorage.getItem("removedChannels") || "[]");
        if(!removed.includes(id)){
            removed.push(id);
            localStorage.setItem("removedChannels", JSON.stringify(removed));
        }
    } else {
        // Remove from custom channels list
        let custom = JSON.parse(localStorage.getItem("customChannels") || "[]");
        custom = custom.filter(c => c.id !== id);
        localStorage.setItem("customChannels", JSON.stringify(custom));
    }

    allChannels = document.querySelectorAll(".channel");
    updateStats();
}

// ========== NEW CATEGORY ==========
function openNewCategoryModal(){
    document.getElementById("newCategoryModal").classList.add("active");
    document.getElementById("categoryName").value = "";
    document.getElementById("categoryEmoji").value = "";
    document.getElementById("categoryError").classList.remove("show");
}

function closeNewCategoryModal(){
    document.getElementById("newCategoryModal").classList.remove("active");
}

function addNewCategory(){
    let name = document.getElementById("categoryName").value.trim();
    let emoji = document.getElementById("categoryEmoji").value.trim();
    let errorEl = document.getElementById("categoryError");

    if(!name){
        errorEl.textContent = "Please enter a category name.";
        errorEl.classList.add("show");
        return;
    }

    let categoryKey = name.toLowerCase();

    // Check for duplicate
    let existing = document.querySelectorAll(".category-title");
    for(let i = 0; i < existing.length; i++){
        let existingKey = existing[i].textContent.trim().toLowerCase().replace(/^[^a-z]+/, '').trim();
        if(existingKey === categoryKey){
            errorEl.textContent = "This category already exists!";
            errorEl.classList.add("show");
            return;
        }
    }

    let title = emoji ? emoji + " " + name : name;

    // Create category HTML
    let categoryDiv = document.createElement("div");
    categoryDiv.className = "category";
    categoryDiv.dataset.custom = "true";
    var catTitle = document.createElement("h2");
    catTitle.className = "category-title";
    catTitle.textContent = title;
    categoryDiv.appendChild(catTitle);
    var catGrid = document.createElement("div");
    catGrid.className = "grid";
    categoryDiv.appendChild(catGrid);

    // Insert before footer copyright comment
    let main = document.querySelector("main.main");
    let lastCategory = main.querySelectorAll(".category");
    lastCategory[lastCategory.length - 1].after(categoryDiv);

    // Save to localStorage
    let customCategories = JSON.parse(localStorage.getItem("customCategories") || "[]");
    customCategories.push({ name: name, emoji: emoji, key: categoryKey });
    localStorage.setItem("customCategories", JSON.stringify(customCategories));

    // Refresh
    updateStats();
    closeNewCategoryModal();
}

// ========== NOTES ==========
let editingNoteId = null;

function openNotesModal(){
    document.getElementById("notesModal").classList.add("active");
    hideNoteEditor();
    renderNotesList();
}

function closeNotesModal(){
    document.getElementById("notesModal").classList.remove("active");
    editingNoteId = null;
}

function renderNotesList(){
    let list = document.getElementById("notesList");
    let notes = JSON.parse(localStorage.getItem("notes") || "[]");
    list.replaceChildren();

    if(notes.length === 0){
        var emptyMsg = document.createElement("div");
        emptyMsg.className = "notes-empty";
        emptyMsg.textContent = 'No notes yet. Click "+ New Note" to create one.';
        list.appendChild(emptyMsg);
        return;
    }

    notes.sort(function(a,b){ return b.updated - a.updated; });

    notes.forEach(function(note){
        let item = document.createElement("div");
        item.className = "note-item";

        let title = document.createElement("span");
        title.className = "note-title";
        title.textContent = note.title;
        item.appendChild(title);

        let date = document.createElement("span");
        date.className = "note-date";
        date.textContent = new Date(note.updated).toLocaleDateString();
        item.appendChild(date);

        let actions = document.createElement("div");
        actions.className = "note-actions";

        let editBtn = document.createElement("button");
        editBtn.className = "cat-action-btn";
        editBtn.textContent = "Edit";
        editBtn.onclick = function(e){
            e.stopPropagation();
            showNoteEditor(note.id);
        };
        actions.appendChild(editBtn);

        let delBtn = document.createElement("button");
        delBtn.className = "cat-action-btn danger";
        delBtn.textContent = "Delete";
        delBtn.onclick = function(e){
            e.stopPropagation();
            deleteNote(note.id, note.title);
        };
        actions.appendChild(delBtn);

        item.appendChild(actions);
        list.appendChild(item);
    });
}

function showNoteEditor(noteId){
    editingNoteId = noteId || null;
    document.getElementById("notesListView").style.display = "none";
    document.getElementById("notesEditorView").style.display = "block";
    document.getElementById("notesCloseBtn").style.display = "none";
    document.getElementById("noteError").classList.remove("show");

    if(noteId){
        let notes = JSON.parse(localStorage.getItem("notes") || "[]");
        let note = notes.find(function(n){ return n.id === noteId; });
        if(note){
            document.getElementById("noteTitle").value = note.title;
            document.getElementById("noteContent").value = note.content;
        }
    } else {
        document.getElementById("noteTitle").value = "";
        document.getElementById("noteContent").value = "";
    }

    document.getElementById("noteTitle").focus();
}

function hideNoteEditor(){
    document.getElementById("notesListView").style.display = "block";
    document.getElementById("notesEditorView").style.display = "none";
    document.getElementById("notesCloseBtn").style.display = "block";
    document.getElementById("noteError").classList.remove("show");
    editingNoteId = null;
}

function saveNote(){
    let title = document.getElementById("noteTitle").value.trim();
    let content = document.getElementById("noteContent").value;
    let errorEl = document.getElementById("noteError");

    if(!title){
        errorEl.textContent = "Please enter a title.";
        errorEl.classList.add("show");
        return;
    }

    let notes = JSON.parse(localStorage.getItem("notes") || "[]");
    let now = Date.now();

    if(editingNoteId){
        let note = notes.find(function(n){ return n.id === editingNoteId; });
        if(note){
            note.title = title;
            note.content = content;
            note.updated = now;
        }
    } else {
        notes.push({
            id: "note-" + now,
            title: title,
            content: content,
            created: now,
            updated: now
        });
    }

    localStorage.setItem("notes", JSON.stringify(notes));
    hideNoteEditor();
    renderNotesList();
}

function deleteNote(id, title){
    if(!confirm('Delete "' + title + '"?')) return;
    let notes = JSON.parse(localStorage.getItem("notes") || "[]");
    notes = notes.filter(function(n){ return n.id !== id; });
    localStorage.setItem("notes", JSON.stringify(notes));
    renderNotesList();
}

// ========== MANAGE CATEGORIES ==========
function openManageCategoriesModal(){
    document.getElementById("manageCategoriesModal").classList.add("active");
    document.getElementById("manageError").classList.remove("show");
    renderCategoryList();
}

function closeManageCategoriesModal(){
    document.getElementById("manageCategoriesModal").classList.remove("active");
}

function renderCategoryList(){
    let list = document.getElementById("categoryList");
    list.replaceChildren();

    let titles = document.querySelectorAll(".category-title");
    titles.forEach(function(title, idx){
        let text = title.textContent.trim();
        let categoryDiv = title.closest(".category");
        let isCustom = categoryDiv && categoryDiv.dataset.custom === "true";
        let grid = categoryDiv ? categoryDiv.querySelector(".grid") : null;
        let channelCount = grid ? grid.querySelectorAll(".channel").length : 0;

        let item = document.createElement("div");
        item.className = "category-manage-item";

        let info = document.createElement("span");
        info.className = "cat-info";
        info.textContent = text + " (" + channelCount + ")" + (isCustom ? "" : " [built-in]");
        item.appendChild(info);

        let actions = document.createElement("div");
        actions.className = "cat-actions";

        // Rename button
        let renameBtn = document.createElement("button");
        renameBtn.className = "cat-action-btn";
        renameBtn.textContent = "Rename";
        renameBtn.onclick = function(){
            startRenameCategory(item, title, text, isCustom);
        };
        actions.appendChild(renameBtn);

        // Delete button (only for custom categories)
        if(isCustom){
            let deleteBtn = document.createElement("button");
            deleteBtn.className = "cat-action-btn danger";
            deleteBtn.textContent = "Delete";
            deleteBtn.onclick = function(){
                deleteCategory(categoryDiv, text, channelCount);
            };
            actions.appendChild(deleteBtn);
        }

        item.appendChild(actions);
        list.appendChild(item);
    });
}

function startRenameCategory(item, titleEl, currentText, isCustom){
    let info = item.querySelector(".cat-info");
    let actions = item.querySelector(".cat-actions");
    info.style.display = "none";
    actions.style.display = "none";

    let input = document.createElement("input");
    input.className = "category-rename-input";
    input.value = currentText;
    item.insertBefore(input, info);
    input.focus();
    input.select();

    let saveBtn = document.createElement("button");
    saveBtn.className = "cat-action-btn";
    saveBtn.textContent = "Save";
    saveBtn.style.marginLeft = "6px";
    item.appendChild(saveBtn);

    let cancelBtn = document.createElement("button");
    cancelBtn.className = "cat-action-btn";
    cancelBtn.textContent = "Cancel";
    cancelBtn.style.marginLeft = "4px";
    item.appendChild(cancelBtn);

    function saveRename(){
        let newName = input.value.trim();
        if(!newName){
            showErrorManage("Category name cannot be empty.");
            return;
        }

        let newCatKey = newName.toLowerCase().replace(/^[^a-z]+/, "").trim();

        // Update DOM
        titleEl.textContent = newName;

        // Update localStorage if custom
        if(isCustom){
            let customCategories = JSON.parse(localStorage.getItem("customCategories") || "[]");
            let oldKey = currentText.toLowerCase().replace(/^[^a-z]+/, "").trim();
            customCategories.forEach(function(cat){
                if(cat.key === oldKey){
                    let emoji = newName.match(/^[^a-z]+/);
                    cat.name = newName.replace(/^[^a-z]+/, "").trim();
                    cat.emoji = emoji ? emoji[0].trim() : "";
                    cat.key = newCatKey;
                }
            });
            localStorage.setItem("customCategories", JSON.stringify(customCategories));

            // Update custom channels with old category key
            let customChannels = JSON.parse(localStorage.getItem("customChannels") || "[]");
            customChannels.forEach(function(ch){
                if(ch.categoryKey === oldKey){
                    ch.categoryKey = newName.toLowerCase().replace(/^[^a-z]+/, "").trim();
                    ch.category = ch.categoryKey;
                }
            });
            localStorage.setItem("customChannels", JSON.stringify(customChannels));
        }

        // Update data-category on channel DOM elements
        let grid = titleEl.closest(".category").querySelector(".grid");
        if(grid){
            grid.querySelectorAll(".channel").forEach(function(c){
                c.dataset.category = newCatKey;
            });
        }

        allChannels = document.querySelectorAll(".channel");
        renderCategoryList();
        initDragAndDrop();
    }

    saveBtn.onclick = saveRename;
    input.onkeydown = function(e){
        if(e.key === "Enter") saveRename();
        if(e.key === "Escape") renderCategoryList();
    };
    cancelBtn.onclick = function(){ renderCategoryList(); };
}

function deleteCategory(categoryDiv, text, channelCount){
    let msg = 'Delete "' + text.trim() + '"';
    if(channelCount > 0){
        msg += " and its " + channelCount + " channel(s)";
    }
    msg += "?";

    if(!confirm(msg)) return;

    // Remove channel IDs from customChannels and localStorage
    let grid = categoryDiv.querySelector(".grid");
    if(grid){
        let channelIds = Array.from(grid.querySelectorAll(".channel")).map(function(c){ return c.dataset.id; });
        let customChannels = JSON.parse(localStorage.getItem("customChannels") || "[]");
        customChannels = customChannels.filter(function(ch){ return !channelIds.includes(ch.id); });
        localStorage.setItem("customChannels", JSON.stringify(customChannels));

        // Also remove favorites and recent entries for these channels
        let favs = JSON.parse(localStorage.getItem("favs") || "[]");
        favs = favs.filter(function(f){ return !channelIds.includes(f); });
        localStorage.setItem("favs", JSON.stringify(favs));
    }

    // Remove from customCategories localStorage
    let customCategories = JSON.parse(localStorage.getItem("customCategories") || "[]");
    let catKey = text.trim().toLowerCase().replace(/^[^a-z]+/, "").trim();
    customCategories = customCategories.filter(function(c){ return c.key !== catKey; });
    localStorage.setItem("customCategories", JSON.stringify(customCategories));

    // Remove from DOM
    categoryDiv.remove();

    allChannels = document.querySelectorAll(".channel");
    updateStats();
    renderCategoryList();
}

function showErrorManage(msg){
    let el = document.getElementById("manageError");
    el.textContent = msg;
    el.classList.add("show");
}

// Load custom categories on page load
function loadCustomCategories(){
    let customCategories = JSON.parse(localStorage.getItem("customCategories") || "[]");
    customCategories.forEach(function(cat){
        // Check if already exists
        let exists = false;
        document.querySelectorAll(".category-title").forEach(function(t){
            if(t.textContent.toLowerCase().includes(cat.key)) exists = true;
        });
        if(exists) return;

        let title = cat.emoji ? cat.emoji + " " + cat.name : cat.name;
        let categoryDiv = document.createElement("div");
        categoryDiv.className = "category";
        categoryDiv.dataset.custom = "true";
        var catTitle = document.createElement("h2");
        catTitle.className = "category-title";
        catTitle.textContent = title;
        categoryDiv.appendChild(catTitle);
        var catGrid = document.createElement("div");
        catGrid.className = "grid";
        categoryDiv.appendChild(catGrid);

        let main = document.querySelector("main.main");
        let lastCategory = main.querySelectorAll(".category");
        lastCategory[lastCategory.length - 1].after(categoryDiv);
    });
}

// ========== UPDATED EXPORT/IMPORT/RESET ==========
function exportDashboard(){
    let data = {
        favs: JSON.parse(localStorage.getItem("favs") || "[]"),
        recent: JSON.parse(localStorage.getItem("recent") || "[]"),
        channelOrder: JSON.parse(localStorage.getItem("channelOrder") || "{}"),
        theme: localStorage.getItem("theme") || null,
        customChannels: JSON.parse(localStorage.getItem("customChannels") || "[]"),
        removedChannels: JSON.parse(localStorage.getItem("removedChannels") || "[]"),
        customCategories: JSON.parse(localStorage.getItem("customCategories") || "[]"),
        notes: JSON.parse(localStorage.getItem("notes") || "[]"),
        accentColor: localStorage.getItem("accentColor") || null
    };

    let blob = new Blob([JSON.stringify(data, null, 2)], {type: "application/json"});
    let url = URL.createObjectURL(blob);
    let a = document.createElement("a");
    a.href = url;
    a.download = "youtube-dashboard-backup.json";
    a.click();
    URL.revokeObjectURL(url);
}

function importDashboard(event){
    let file = event.target.files[0];
    if(!file) return;

    let reader = new FileReader();
    reader.onload = function(e){
        try {
            let data = JSON.parse(e.target.result);

            /* Validate data types before storing to prevent state corruption */
            if(typeof data !== 'object' || data === null || Array.isArray(data)) {
                alert("Invalid backup format.");
                return;
            }

            if(Array.isArray(data.favs)) localStorage.setItem("favs", JSON.stringify(data.favs));
            if(Array.isArray(data.recent)) localStorage.setItem("recent", JSON.stringify(data.recent));
            if(data.channelOrder && typeof data.channelOrder === 'object' && !Array.isArray(data.channelOrder)) localStorage.setItem("channelOrder", JSON.stringify(data.channelOrder));
            if(typeof data.theme === 'string' && ['dark','light','system'].includes(data.theme)) localStorage.setItem("theme", data.theme);
            if(Array.isArray(data.customChannels)) localStorage.setItem("customChannels", JSON.stringify(data.customChannels));
            if(Array.isArray(data.removedChannels)) localStorage.setItem("removedChannels", JSON.stringify(data.removedChannels));
            if(Array.isArray(data.customCategories)) localStorage.setItem("customCategories", JSON.stringify(data.customCategories));
            if(Array.isArray(data.notes)) localStorage.setItem("notes", JSON.stringify(data.notes));
            if(typeof data.accentColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(data.accentColor)) localStorage.setItem("accentColor", data.accentColor);
            if(typeof data.visionMode === 'boolean') localStorage.setItem("yt-vision-mode", JSON.stringify(data.visionMode));

            alert("Dashboard imported successfully! Page will reload.");
            location.reload();
        } catch(err){
            alert("Invalid file. Please select a valid dashboard backup (.json).");
        }
    };
    reader.readAsText(file);
    event.target.value = "";
}

function resetDashboard(){
    if(!confirm("Reset all settings? This will clear favorites, recent history, channel order, custom channels, and theme.")) return;

    localStorage.removeItem("favs");
    localStorage.removeItem("recent");
    localStorage.removeItem("channelOrder");
    localStorage.removeItem("theme");
    localStorage.removeItem("customChannels");
    localStorage.removeItem("removedChannels");
    localStorage.removeItem("customCategories");
    localStorage.removeItem("notes");
    localStorage.removeItem("accentColor");

    location.reload();
}
