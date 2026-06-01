import { createDentalOSRuntime } from "./core/createDentalOSRuntime.js";
import { renderDentalOSApp } from "../webview-ui/app.js";

const mountNode = document.querySelector("#app");
const runtime = createDentalOSRuntime();

renderDentalOSApp({ mountNode, runtime });