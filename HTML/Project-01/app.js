const sensors = [];
const datas = [];
const areas = [];
const tags = [];
const filterButtons = [...document.querySelectorAll("[data-filter]")];
let areaButtons = [];
let tagButtons = [];
let sensorButtons = [];
const level2Filters = document.getElementById("level-2-filters");
const dataList = document.querySelector("#data-list");
const dataStatus = document.querySelector("#data-status");
const saveFilterButton = document.querySelector('[data-control="save"]');
const clearFilterButton = document.querySelector('[data-control="clear"]');

const FILTER_STORAGE_KEY = "savedSensorFilter";
const GROUP_FILTERS = ["area", "tag", "sensor"];
let currentGroup = "all";
let currentFilter = "all";

function setStatus(message, state = "") {
  dataStatus.textContent = message;
  dataStatus.dataset.state = state;
}

async function loadSnapshot() {
  dataList.disabled = true;
  setStatus("Loading data…");

  try{
   const data = await fetch("./data/sample-boxes.json");
   if(!data.ok) {
     throw new Error(`Could not fetch file ${data.status}`);
   }

   const snapshot = await data.json();
   if(!snapshot) {
    throw new Error("Could not read file");
   }

   if (typeof snapshot !== "object") {
     throw new Error("The snapshot must be an object.");
   }
   if(!snapshot.updatedAt) {
     throw new Error("The snapshot must include an 'updatedAt' field.");
   }
   for (const box of snapshot.boxes) {
     const validBox =
       box &&
       typeof box._id === "string" &&
       typeof box.name === "string" &&
       typeof box.area === "string" &&
       Array.isArray(box.tag) &&
       box.tag.every((t) => typeof t === "string" && t.trim() !== "") &&
       box.currentLocation?.type === "Point" &&
       Array.isArray(box.currentLocation.coordinates) &&
       box.currentLocation.coordinates.length === 2 &&
       (box.lastMeasurementAt === null || typeof box.lastMeasurementAt === "string")  &&
       Array.isArray(box.sensors);
       //console.log(`box._id: ${box._id}, box.name: ${box.name}, box.area: ${box.area}, box.tag: ${box.tag}, box.currentLocation.coordinates: ${box.currentLocation.coordinates}, box.lastMeasurementAt: ${box.lastMeasurementAt}, box.sensors: ${box.sensors}`);

     if (!validBox) {
       throw new Error(`Box ${box?._id} is invalid.`);
     }
    
     for (const sensor of box.sensors) {
       let m = sensor.lastMeasurement;
       const validSensor =
         sensor &&
         typeof sensor._id === "string" &&
         typeof sensor.title === "string" &&
         typeof sensor.unit === "string" &&
         typeof sensor.sensorType === "string";

       if(typeof m === "string"){
         let value = "data not found";
         let createdAt = "data not found";
         let emptyString = [value, createdAt];
         m = emptyString;
         m.value = emptyString[0];
         m.createdAt = emptyString[1];
         //console.log(`m is ${m[0]}, ${m[1]} \nvalue is ${m.value} \ncreatedAt is ${m.createdAt}\n`);
       }
       if(!typeof m === "string"){
         typeof m.value === "string"
         typeof m.createdAt === "string"
         }
       if(!m.value) {
         throw new Error(`Last measurement for sensor ${sensor._id}: value is invalid.`);
       }
       if(!m.createdAt){
        throw new Error(`Last measurement for sensor ${sensor._id}: createdAt is invalid.`);
       }
       if (!validSensor) {
         throw new Error(`Sensor ${sensor?._id} in box ${box._id} is invalid.`);
       }   
     }
     let currentBox = {
        _id: box._id,
        name: box.name,
        area: box.area,
        tag: box.tag,
        location: `(${box.currentLocation.coordinates[1]}, ${box.currentLocation.coordinates[0]})`,
        lastMeasurementAt: box.lastMeasurementAt,
        sensor: box.sensors.map((sensor) => ({
            _id: sensor.length === 0 ? "" : sensor._id,
            title: sensor.length === 0 ? "" : sensor.title,
            unit: sensor.length === 0 ? "" : sensor.unit,
            sensorType:  sensor.length === 0 ? "" : sensor.sensorType,
            lastMeasurement: {
                value: sensor.lastMeasurement.value,
                createdAt: sensor.lastMeasurement.createdAt,
            },
        }))      
     };
     datas.push(currentBox);
     currentBox.tag.forEach(item => {
       if(!tags.includes(item)){
         tags.push(item);
       }
     });
     if(!areas.includes(currentBox.area)){
           areas.push(currentBox.area);
      }
      currentBox.sensor.forEach(item => {
       if(!sensors.includes(item.title)){
         sensors.push(item.title.toLowerCase());
       }
     });
   }
   if(snapshot.boxes.length === 0) {
     dataList.replaceChildren();
     const option = document.createElement("option");
     option.textContent = "No data available";
     dataList.append(option);
     setStatus("No data is currently available.", "error");
     return;
   }
   await loadSavedFilter();
   dataList.disabled = false;
   setStatus(`Loaded ${snapshot.boxes.length} boxes from snapshot.`);
  } catch(error){
   console.error(error);
   const option = document.createElement("option");
   option.textContent = "Data unavailable";
   dataList.append(option);
   setStatus("Could not load data. Try again later.", "error");
  }
}

async function getVisibleData(filter) {
  if (filter === "all") {
    return datas;
  } else if (areas.includes(filter)){
    return datas.filter((data) => data.area === filter);
  } else if(tags.includes(filter)){
    return datas.filter(data => data.tag.includes(filter));
  } else if(sensors.includes(filter)){
      return datas.filter( data => data.sensor.filter(sensor => sensor.title.includes(filter)));
  }
  return datas;
}

function createDataCard(data, filter) {
  const article = document.createElement("article"); // the card container
  const topic = document.createElement("p"); // areas
  const heading = document.createElement("h3"); // the name
  const location = document.createElement("p"); // the location
  const sensor = document.createElement("p"); // the sensors
  const temperature = document.createElement("p"); // the temperature

  article.className = "data-card";
  article.dataset.dataId = String(data._id);

  topic.className = "data-topic";
  topic.textContent = `Area: ${data.area}`;
  
  heading.textContent = data.name;
  location.textContent = `Area Coordinates: ${data.location}`;
  sensor.textContent = `There are ${data.sensor.length} sensors in the area.`;

  const tempSensor = data.sensor.find(sense => sense.title === "Temperature");
  const unit = data.sensor.filter(sense => sense.unit);

  if (tempSensor) {
    temperature.textContent = `It's ${tempSensor.lastMeasurement.value} ${tempSensor.unit}.`;
  } else {
    temperature.textContent = "No temperature reading.";
  }

  if(filter === "all"){
      const topic2 = document.createElement("p"); // tags
      topic2.className = "data-topic";
      let indicator = "";
      if(data.tag.length === 1){
          indicator = "Tag"
      } else{
          indicator = "Tags"
      }
      topic2.textContent = `${indicator}: ${data.tag.join(", ")}`;
      article.append(topic, topic2, heading, location, sensor, temperature);
      return article;
  } else if(areas.includes(filter)){
      // topic = tags
      topic.className = "data-topic";
      let indicator = "";
      if(data.tag.length === 1){
          indicator = "Tag"
      } else{
          indicator = "Tags"
      }
      topic.textContent = `${indicator}: ${data.tag.join(", ")}`;
      article.append(topic, heading, location, sensor, temperature);
      return article;
  } else if(tags.includes(filter)){
      // topic = areas
      article.append(topic, heading, location, sensor, temperature);
      return article;
  } else if(sensors.includes(filter)){
      const topic2 = document.createElement("p"); // tags
      topic2.className = "data-topic";
      let indicator = "";
      if(data.tag.length === 1){
          indicator = "Tag"
      } else{
          indicator = "Tags"
      }
      topic2.textContent = `${indicator}: ${data.tag.join(", ")}`;
      article.append(topic, topic2, heading, location, temperature);
  }
  return article;
}

async function renderData(buttonFilter) {
  if (buttonFilter === "all" || GROUP_FILTERS.includes(buttonFilter)) {
    currentGroup = buttonFilter;
  }
  currentFilter = buttonFilter;

  if(buttonFilter === "area") {
    // Show AREA filter button as active
    createAreaButtons();
    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
    });
    dataList.replaceChildren();
    dataStatus.textContent = "";
    return;
  } else if(areas.includes(buttonFilter)) {
    // Show AREA filter button as active
    areaButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
    });
    // Filter using the area filters
    const visibleData = await getVisibleData(buttonFilter);
    dataList.replaceChildren();

    visibleData.forEach((data) => {
      dataList.append(createDataCard(data, buttonFilter));
    });
    const label = visibleData.length === 1 ? "area" : "areas";
    dataStatus.textContent = `Showing ${visibleData.length} ${label}.`;
    return;
  } else if(buttonFilter === "tag"){
    // Show TAG filter button as active
    createTagButtons();
    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
    });
    dataList.replaceChildren();
    dataStatus.textContent = "";
    return;
  } else if(tags.includes(buttonFilter)) {
    // Show TAG filter button as active
    tagButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
    });
    // Filter using the area filters
    const visibleData = await getVisibleData(buttonFilter);
    dataList.replaceChildren();

    visibleData.forEach((data) => {
      dataList.append(createDataCard(data, buttonFilter));
    });
    const label = visibleData.length === 1 ? "tag" : "tags";
    dataStatus.textContent = `Showing ${visibleData.length} ${label}`;
    return;
  } else if(buttonFilter === "sensor"){
    // Show SENSOR filter as active
    createSensorButtons();
    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
    });
    dataList.replaceChildren();
    dataStatus.textContent = "";
    return;
  } else if(sensors.includes(buttonFilter)) {
    // Show TAG filter button as active
    sensorButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
    });
    // Filter using the area filters
    const visibleData = await getVisibleData(buttonFilter);
    dataList.replaceChildren();

    visibleData.forEach((data) => {
      dataList.append(createDataCard(data, buttonFilter));
    });
    const label = visibleData.length === 1 ? "sensor" : "sensors";
    dataStatus.textContent = `Showing ${visibleData.length} ${label}`;
    return;
  }
  // filter ==== "all"
  level2Filters.replaceChildren();
  const visibleData = await getVisibleData(buttonFilter);
  dataList.replaceChildren();

  visibleData.forEach((data) => {
    dataList.append(createDataCard(data, buttonFilter));
  });

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === buttonFilter));
  });
   const label = visibleData.length === 1 ? "area" : "areas";
   dataStatus.textContent = `Showing ${visibleData.length} ${label}.`;
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        renderData(button.dataset.filter);
    });
});

function createAreaButtons(){
    let count = 0;
    level2Filters.replaceChildren();
    areaButtons = [];
    areas.forEach(area => {
      const button = document.createElement("button");

      button.type = "button";
      // button.dataFilter = area.toLowerCase();
      button.setAttribute("data-filter", area.toLowerCase());
      if(count === 0){
          button.setAttribute("aria-pressed", "true");
      }else{
          button.setAttribute("aria-pressed", "false");
      }
      button.textContent = area.toUpperCase();
      button.addEventListener("click", () => {
        renderData(button.dataset.filter);
      });

      level2Filters.appendChild(button);
      count += 1;
    areaButtons.push(button);
    });
}

function createTagButtons(){
    let count = 0;
    level2Filters.replaceChildren();
    tagButtons = [];
    tags.forEach(tag => {
      const button = document.createElement("button");

      button.type = "button";
      button.setAttribute("data-filter", tag.toLowerCase());
      if(count === 0){
          button.setAttribute("aria-pressed", "true");
      }else{
          button.setAttribute("aria-pressed", "false");
      }
      button.textContent = tag.toUpperCase();
      button.addEventListener("click", () => {
        renderData(button.dataset.filter);
      });

      level2Filters.appendChild(button);
      count +=1;
      tagButtons.push(button);
    });
}

function createSensorButtons(){
    let count = 0;
    level2Filters.replaceChildren();
    sensorButtons = [];
    // sensors.forEach(sensor => {
    //   const button = document.createElement("button");

    //   button.type = "button";
    //   button.setAttribute("data-filter", sensor.toLowerCase());
    //   if(count === 0){
    //       button.setAttribute("aria-pressed", "true");
    //   }else{
    //       button.setAttribute("aria-pressed", "false");
    //   }
    //   button.textContent = sensor.toUpperCase();
    //   button.addEventListener("click", () => {
    //     renderData(button.dataset.filter);
    //   });

    //   level2Filters.appendChild(button);
    //   count +=1;
    //   sensorButtons.push(button);
    // });

    const button = document.createElement("button");

    button.type = "button";
    button.setAttribute("data-filter", "temperature".toLowerCase());
    button.setAttribute("aria-pressed", "true");
    button.textContent = "temperature".toUpperCase();
    button.addEventListener("click", () => {
      renderData(button.dataset.filter);
    });

    level2Filters.appendChild(button);
    sensorButtons.push(button);
}

function getSavedFilter() {
  try{
    const saved = localStorage.getItem(FILTER_STORAGE_KEY);
    if(!saved) {
      return null;
    }
    return JSON.parse(saved);
  } catch(error){
    console.error(error);
    return null;
  }
}
 
function saveFilter(filter) {
  try{
    localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filter));
    return true;
  } catch(error){
    console.error(error);
    return false;
  }
}
 
function clearFilter() {
  try{
    localStorage.removeItem(FILTER_STORAGE_KEY);
  } catch(error){
    console.error(error);
  }
}
 
async function loadSavedFilter() {
  const saved = getSavedFilter();
 
  if(!saved || !GROUP_FILTERS.includes(saved.group)) {
    // No saved filter, show everything
    await renderData("all");
    return;
  }
 
  // Show the saved group first so its level-2 buttons get created
  await renderData(saved.group);
  if(saved.filter === saved.group) {
    return;
  }
 
  // Make sure the saved filter still has a button
  const savedButton = [...level2Filters.children].find(button => button.dataset.filter === saved.filter);
  if(savedButton) {
    await renderData(saved.filter);
  } else{
    // The data changed since the filter was saved
    clearFilter();
  }
}
 
saveFilterButton.addEventListener("click", () => {
  const saved = saveFilter({ group: currentGroup, filter: currentFilter });
  if(saved) {
    setStatus(`Saved ${currentFilter.toUpperCase()} as your default view.`, "success");
  } else{
    setStatus("Your browser blocked saving this filter.", "error");
  }
});
 
clearFilterButton.addEventListener("click", () => {
  clearFilter();
  setStatus("Saved filter cleared.");
});

loadSnapshot();