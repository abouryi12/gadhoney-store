import { ArrowPathIcon } from "@heroicons/react/24/outline";
import React from "react";

const Spinner = () => (
  <div className="flex items-center justify-center h-full">
    <ArrowPathIcon className="animate-spin h-8 w-8 text-forest-500" />
  </div>
);

export default Spinner;
