import { RouterProvider } from "react-router";
import { Providers } from "./providers";
import { router } from "./router";
import { useInitUser } from "../features/init-user/useInitUser";

function AppContent() {
  useInitUser();

  return <RouterProvider router={router} />;
}

function App() {
  return (
    <Providers>
      <AppContent />
    </Providers>
  );
}

export default App;
