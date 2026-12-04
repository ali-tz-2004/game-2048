import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the 2048 game", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "2048" })).toBeInTheDocument();
});
