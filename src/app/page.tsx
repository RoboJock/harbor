import { Suspense } from "react";
import { Directory } from "../components/Directory";

export default function Page() {
  return (
    <Suspense fallback={<p className="status">Loading the list…</p>}>
      <Directory />
    </Suspense>
  );
}
