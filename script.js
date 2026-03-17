/*--------------------------------------------------------------------
GGR472 LAB 4: Incorporating GIS Analysis into web maps using Turf.js 
--------------------------------------------------------------------*/

/*--------------------------------------------------------------------
Step 1: INITIALIZE MAP
--------------------------------------------------------------------*/
// Define access token
mapboxgl.accessToken = 'pk.eyJ1IjoiamFuaWNlNDA0IiwiYSI6ImNtYW56cTZmZzAxcHUybXE0cmpmcng1dzEifQ.SUIs5UGxRbRMgrc9zC1PAg'; //****ADD YOUR PUBLIC ACCESS TOKEN*****

// Initialize map and edit to your preference
const map = new mapboxgl.Map({
    container: 'map', // container id in HTML
    style: 'mapbox://styles/mapbox/light-v11',  // ****ADD MAP STYLE HERE *****
    center: [-79.39, 43.65],  // starting point, longitude/latitude
    zoom: 11 // starting zoom level
});


/*--------------------------------------------------------------------
Step 2: VIEW GEOJSON POINT DATA ON MAP
--------------------------------------------------------------------*/
//HINT: Create an empty variable
//      Use the fetch method to access the GeoJSON from your online repository
//      Convert the response to JSON format and then store the response in your new variable

let colgeojson;

fetch('data/pedcyc_collision_06-21.geojson')
    .then(response => response.json())
    .then(response => {
        console.log(response);
        colgeojson = response;
    });

map.on('load', () => {

    // Add data sources containing point and line data
    map.addSource('pedcyc_collisions', {
        type: 'geojson',
        data: 'data/pedcyc_collision_06-21.geojson'
    });

    map.addLayer({
        'id': 'pedcyc_collision_points',
        'type': 'circle',
        'source': 'pedcyc_collisions',
        'layout': { visibility: 'visible' },
        'paint': {
            'circle-radius': 6,
            'circle-color': '#000000'
        }
    });

    /*--------------------------------------------------------------------
        Step 3: CREATE BOUNDING BOX AND HEXGRID
    --------------------------------------------------------------------*/
    //HINT: All code to create and view the hexgrid will go inside a map load event handler
    //      First create a bounding box around the collision point data
    //      Access and store the bounding box coordinates as an array variable
    //      Use bounding box coordinates as argument in the turf hexgrid function
    //      **Option: You may want to consider how to increase the size of your bbox to enable greater geog coverage of your hexgrid
    //                Consider return types from different turf functions and required argument types carefully here

    var bbox = [-79.79, 43.45, -78.99, 44.00];
    var cellSide = 0.5;
    var options = { units: "kilometers" };

    var hexgrid = turf.hexGrid(bbox, cellSide, options);

    /*--------------------------------------------------------------------
    Step 4: AGGREGATE COLLISIONS BY HEXGRID
    --------------------------------------------------------------------*/
    // HINT: Use Turf collect function to collect all '_id' properties from the collision points data for each heaxagon
    //      View the collect output in the console. Where there are no intersecting points in polygons, arrays will be empty

    let collishex = turf.collect(hexgrid, colgeojson, '_id', 'values');

    let maxcollis = 0;

    collishex.features.forEach((feature) => { // iterates through the features, in this case hexagons
        feature.properties.COUNT = feature.properties.values.length // assigns each hexagon a value based on the number of items in its 'values' field
        if (feature.properties.COUNT > maxcollis) { // applies the condition to hexagons whose feature count is greater than the current value of maxcollis
            console.log(feature); // saves count to the console to allow viewing
            maxcollis = feature.properties.COUNT // updates the value of maxcollis to reflect the number of collisions in the hexagon
        }
    });

    // /*--------------------------------------------------------------------
    // Step 5: FINALIZE YOUR WEB MAP
    // --------------------------------------------------------------------*/
    // HINT: Think about the display of your data and usability of your web map.
    //      Update the addlayer paint properties for your hexgrid using:
    //        - an expression
    //        - The COUNT attribute
    //        - The maximum number of collisions found in a hexagon
    //      Add a legend and additional functionality including pop-up windows

    map.addSource('collishex', {
        type: 'geojson',
        data: collishex
    });

    map.addLayer({
        id: 'collishex_layer',
        type: 'line',
        source: 'collishex',
        paint: {
            'line-color': '#003cff',
            'line-width': 1,
            'fill-color': [
            'interpolate',
            ['linear'], ['to-number', ['get', 'COUNT']],
            0,  '#ffffcc',
            12, '#c2e699',
            24, '#78c679',
            36, '#31a354',
            48, '#006837',
            60, '#004529'
        ],
        'fill-opacity': 0.75
        }
    });
});