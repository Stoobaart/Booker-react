import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createBrowserRouter, RouterProvider, Outlet, useLocation } from "react-router-dom";
import "./App.scss";
import SplashScreen from "./features/scenes/splash/pages/SplashScreen";
import Beginnings from "./features/scenes/beginnings/pages/Beginnings";
import GreatPortlandStreetUnderground from "./features/scenes/greatPortlandStreetUnderground/pages/GreatPortlandStreetUnderground";
import GreatPortlandStreetTicketHall from "./features/scenes/greatPortlandStreetTicketHall/pages/GreatPortlandStreetTicketHall";
import GreatPortlandStreetExterior from "./features/scenes/greatPortlandStreetExterior/pages/GreatPortlandStreetExterior";
import VictimsFlatLivingRoom from "./features/scenes/victimsFlatLivingRoom/pages/VictimsFlatLivingRoom";
import VictimsFlatBedroom from "./features/scenes/victimsFlatBedroom/pages/VictimsFlatBedroom";
import VictimsFlatKitchen from "./features/scenes/victimsFlatKitchen/pages/VictimsFlatKitchen";
import VictimsFlatHallway from "./features/scenes/victimsFlatHallway/pages/VictimsFlatHallway";
import ResidentialStreet from "./features/scenes/residentialStreet/pages/ResidentialStreet";
import Inventory from "./features/inventory/components/Inventory";
import { closeInventory } from "./features/inventory/slices/inventorySlice";
import { closeNotebook } from "./features/investigation/slices/investigationSlice";
import { closeBoard } from "./features/deduction/slices/deductionSlice";
import InventoryButton from "./features/inventory/components/InventoryButton";
import Notebook from "./features/investigation/components/Notebook";
import NotebookButton from "./features/investigation/components/NotebookButton";
import NoteToast from "./features/investigation/components/NoteToast";
import DeductionBoard from "./features/deduction/components/DeductionBoard";
import DeductionBoardButton from "./features/deduction/components/DeductionBoardButton";
import FullscreenButton from "./shared/components/FullscreenButton";
import RouteMusic from "./shared/components/RouteMusic";
import TutorialOverlay from "./features/tutorial/components/TutorialOverlay";
import { PlayerProvider } from "./features/player/context/PlayerContext";

function Layout() {
  const location = useLocation();
  const dispatch = useDispatch();
  const showInventory = location.pathname !== '/';

  const isInventoryOpen = useSelector((state) => state.inventory.isOpen);
  const isNotebookOpen = useSelector((state) => state.investigation.isNotebookOpen);
  const isBoardOpen = useSelector((state) => state.deduction.isBoardOpen);

  // Back to the title screen with one still open would leave it over the menu. Only what's open is closed:
  // any dispatch rewrites the save, which the title screen otherwise leaves alone
  useEffect(() => {
    if (showInventory) return;
    if (isInventoryOpen) dispatch(closeInventory());
    if (isNotebookOpen) dispatch(closeNotebook());
    if (isBoardOpen) dispatch(closeBoard());
  }, [showInventory, isInventoryOpen, isNotebookOpen, isBoardOpen, dispatch]);

  return (
    <PlayerProvider>
      <Outlet />
      {/* The icon menus go here, over the whole scene (InteractionMenu) */}
      <div id="interaction-menus" className="interaction-menus" />
      {/* After the Outlet: before it, StrictMode in dev kept the title screen's old state on Back */}
      <RouteMusic />
      {showInventory && <FullscreenButton />}
      {showInventory && <DeductionBoardButton />}
      {showInventory && <NotebookButton />}
      {showInventory && <InventoryButton />}
      <Inventory hidden={!showInventory} />
      <Notebook />
      <DeductionBoard />
      <NoteToast />
      <TutorialOverlay />
    </PlayerProvider>
  );
}

const routes = [
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <SplashScreen />,
      },
      {
        path: "/beginnings",
        element: <Beginnings />,
      },
      {
        path: "/great-portland-street",
        element: <GreatPortlandStreetUnderground />,
      },
      {
        path: "/great-portland-street-ticket-hall",
        element: <GreatPortlandStreetTicketHall />,
      },
      {
        path: "/great-portland-street-exterior",
        element: <GreatPortlandStreetExterior />,
      },
      {
        path: "/residential-street",
        element: <ResidentialStreet />,
      },
      {
        path: "/victims-flat-hallway",
        element: <VictimsFlatHallway />,
      },
      {
        path: "/victims-flat-living-room",
        element: <VictimsFlatLivingRoom />,
      },
      {
        path: "/victims-flat-kitchen",
        element: <VictimsFlatKitchen />,
      },
      {
        path: "/victims-flat-bedroom",
        element: <VictimsFlatBedroom />,
      },
    ],
  },
];

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});

function App() {
  return <RouterProvider router={router} />;
}

export default App;
