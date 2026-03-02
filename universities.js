const regionsContainer = document.getElementById("regionsContainer");

let regions = [];
let provinces = [];
let cities = [];

Promise.all([
    fetch("https://psgc.cloud/api/regions").then(res => res.json()),
    fetch("https://psgc.cloud/api/provinces").then(res => res.json()),
    fetch("https://psgc.cloud/api/cities").then(res => res.json())
])
.then(([r, p, c]) => {
    regions = r;
    provinces = p;
    cities = c;
    buildRegions();
})
.catch(err => {
    regionsContainer.innerHTML = "<p>Error loading PSGC data.</p>";
    console.error(err);
});

function buildRegions() {
    regions.forEach(region => {
        const regionPrefix = region.code.substring(0, 2);
        const regionId = `region-${region.code}`;

        const button = document.createElement("button");
        button.className = "region-btn";
        button.textContent = region.name;

        const content = document.createElement("div");
        content.className = "region-content";
        content.id = regionId;

        regionsContainer.appendChild(button);
        regionsContainer.appendChild(content);

        button.addEventListener("click", () => {
            document.querySelectorAll(".region-content").forEach(c => {
                if (c !== content) c.classList.remove("show");
            });

            content.classList.toggle("show");

            if (!content.dataset.loaded) {
                loadRegionUnits(regionPrefix, content);
            }
        });
    });
}

function loadRegionUnits(prefix, container) {
    container.innerHTML = "";

    const matchedProvinces = provinces.filter(p =>
        p.code.startsWith(prefix)
    );

    const matchedCities = cities.filter(c =>
        c.code.startsWith(prefix)
    );

    if (matchedProvinces.length === 0 && matchedCities.length === 0) {
        container.innerHTML = "<p>No administrative units found.</p>";
        return;
    }

    if (matchedProvinces.length > 0) {
        const title = document.createElement("p");
        title.innerHTML = "<strong>Provinces</strong>";
        container.appendChild(title);

        matchedProvinces.forEach(p => {
            const el = document.createElement("p");
            el.textContent = p.name;
            container.appendChild(el);
        });
    }

    if (matchedCities.length > 0) {
        const title = document.createElement("p");
        title.innerHTML = "<strong>Cities</strong>";
        container.appendChild(title);

        matchedCities.forEach(c => {
            const el = document.createElement("p");
            el.textContent = c.name;
            container.appendChild(el);
        });
    }

    container.dataset.loaded = "true";
}

//chat gpt to