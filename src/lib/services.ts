import { aiApi as liveAi, careApi as liveCare } from "@/lib/api";
import { demoAi, demoCare } from "@/lib/demo";

// Only sign-in and sign-up use the backend for now; every tab runs on demo data.
// Set to false to switch the tabs to the live API.
export const USE_DEMO_DATA: boolean = true;

export const careApi = USE_DEMO_DATA ? demoCare : liveCare;
export const aiApi = USE_DEMO_DATA ? demoAi : liveAi;
