// API KEY : 74a8c75e65275c9874d1b750dbd0404d
// ELEMENTEN
let stadInput = document.getElementById("stadInput");
let weerKnop = document.getElementById("weerKnop");
let favorietKnop = document.getElementById("favorietKnop");
let darkModeKnop = document.getElementById("darkModeKnop");

let stadNaam = document.getElementById("stadNaam");
let temperatuur = document.getElementById("temperatuur");
let gevoelTemp = document.getElementById("gevoelTemp");
let wind = document.getElementById("wind");
let lucht = document.getElementById("lucht");
let zonsopgang = document.getElementById("zonsopgang");
let zonsondergang = document.getElementById("zonsondergang");
let beschrijving = document.getElementById("beschrijving");
let icoon = document.getElementById("icoon");

let forecastDiv = document.getElementById("forecast");
let favorietenDiv = document.getElementById("favorieten");

let apiKey = "74a8c75e65275c9874d1b750dbd0404d";   
let grafiek = null;

// TIJD OMZETTEN
function maakTijd(unix) {
    let d = new Date(unix * 1000);
    let h = d.getHours();
    let m = d.getMinutes();
    if (m < 10) m = "0" + m;
    return h + ":" + m;
}

// WEER OPHALEN
async function haalWeerOp(stad) {

    if (stad === "") {
        alert("Vul een stad in");
        return;
    }

    let weerUrl =
        "https://api.openweathermap.org/data/2.5/weather?q=" +
        stad + "&units=metric&lang=nl&appid=" + apiKey;

    let forecastUrl =
        "https://api.openweathermap.org/data/2.5/forecast?q=" +
        stad + "&units=metric&lang=nl&appid=" + apiKey;

    let weerData = await fetch(weerUrl).then(r => r.json());
    let forecastData = await fetch(forecastUrl).then(r => r.json());

    if (weerData.cod !== 200) {
        alert("Stad niet gevonden");
        return;
    }

    localStorage.setItem("laatsteStad", stad);

    document.querySelectorAll(".kaart").forEach(function (k) {
        k.classList.remove("hidden");
    });

    stadNaam.innerText = weerData.name;
    temperatuur.innerText = Math.round(weerData.main.temp);
    gevoelTemp.innerText = Math.round(weerData.main.feels_like);
    wind.innerText = weerData.wind.speed;
    lucht.innerText = weerData.main.humidity;
    zonsopgang.innerText = maakTijd(weerData.sys.sunrise);
    zonsondergang.innerText = maakTijd(weerData.sys.sunset);
    beschrijving.innerText = weerData.weather[0].description;

    toonForecast(forecastData);
    tekenGrafiek(forecastData);
}

// FORECAST
function toonForecast(data) {

    forecastDiv.innerHTML = "";
    let count = 0;

    for (let i = 0; i < data.list.length; i++) {

        let item = data.list[i];

        if (item.dt_txt.includes("12:00")) {

            let dag = new Date(item.dt * 1000)
                .toLocaleDateString("nl-NL", { weekday: "long" });

            forecastDiv.innerHTML += `
                <div class="dag">
                    <strong>${dag}</strong>
                    <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
                    <p>${Math.round(item.main.temp_min)}° / ${Math.round(item.main.temp_max)}°</p>
                    <p>${item.weather[0].description}</p>
                </div>
            `;

            count++;
            if (count === 5) break;
        }
    }
}

// GRAFIEK
function tekenGrafiek(data) {

    let labels = [];
    let temps = [];

    for (let i = 0; i < 8; i++) {
        labels.push(data.list[i].dt_txt.slice(11, 16));
        temps.push(data.list[i].main.temp);
    }

    if (grafiek) {
        grafiek.destroy();
    }

    grafiek = new Chart(document.getElementById("tempGrafiek"), {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Temperatuur °C",
                data: temps,
                borderColor: "#3b82f6",
                tension: 0.4
            }]
        }
    });
}

// FAVORIETEN
favorietKnop.onclick = function () {

    let stad = stadInput.value;
    if (stad === "") return;

    let favs = JSON.parse(localStorage.getItem("favorieten")) || [];

    if (!favs.includes(stad)) {
        favs.push(stad);
        localStorage.setItem("favorieten", JSON.stringify(favs));
    }

    toonFavorieten();
};

function toonFavorieten() {

    favorietenDiv.innerHTML = "";

    let favs = JSON.parse(localStorage.getItem("favorieten")) || [];

    for (let i = 0; i < favs.length; i++) {
        let btn = document.createElement("button");
        btn.innerText = favs[i];
        btn.onclick = function () {
            haalWeerOp(favs[i]);
        };
        favorietenDiv.appendChild(btn);
    }
}

// DARK MODE
darkModeKnop.onclick = function () {
    document.body.classList.toggle("dark");
};

// START
weerKnop.onclick = function () {
    haalWeerOp(stadInput.value);
};

window.onload = function () {
    toonFavorieten();
    let laatste = localStorage.getItem("laatsteStad");
    if (laatste) {
        haalWeerOp(laatste);
    }
};
