"use client";

import { Check } from "lucide-react";

interface Step {
  id: number;
  name: string;
  description: string;
}

interface EventStepperProps {
  currentStep: number; // 1-indexed (1 to 5)
}

const STEPS: Step[] = [
  { id: 1, name: "Details", description: "Event basics set" },
  { id: 2, name: "Plan", description: "Schedule generated" },
  { id: 3, name: "Venue", description: "Search nearby options" },
  { id: 4, name: "Tracking", description: "Log budget & tasks" },
  { id: 5, name: "Event Day", description: "Launch ceremony" },
];

export default function EventStepper({ currentStep }: EventStepperProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          {STEPS.map((step, idx) => {
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;

            return (
              <div key={step.id} className="flex flex-1 items-center last:flex-none">
                {/* Step Item */}
                <div className="flex flex-col items-center relative z-10">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-300 ${
                      isCompleted
                        ? "border-green-500 bg-green-500 text-white"
                        : isActive
                          ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-200"
                          : "border-gray-200 bg-white text-gray-400"
                    }`}
                  >
                    {isCompleted ? <Check size={16} /> : step.id}
                  </div>

                  <span
                    className={`mt-2.5 text-xs font-bold text-center ${
                      isActive ? "text-blue-600" : isCompleted ? "text-gray-700" : "text-gray-400"
                    }`}
                  >
                    {step.name}
                  </span>
                  
                  <span className="hidden md:block mt-1 text-[10px] text-gray-400 font-medium text-center max-w-[100px]">
                    {step.description}
                  </span>
                </div>

                {/* Connecting Line */}
                {idx < STEPS.length - 1 && (
                  <div className="flex-1 h-0.5 mx-4 bg-gray-100 -translate-y-6">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
                      style={{ width: isCompleted ? "100%" : "0%" }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
