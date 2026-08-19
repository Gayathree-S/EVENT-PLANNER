import React from 'react';

interface TimelineItem {
  time: string;
  title: string;
}

interface TimelineProps {
  schedule: TimelineItem[];
}

export default function Timeline({ schedule }: TimelineProps) {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>No schedule available.</p>
      </div>
    );
  }

  return (
    <div className="relative border-l-2 border-gray-200 ml-4">
      {schedule.map((item, index) => (
        <div key={index} className="mb-8 flex items-start">
          <div className="flex flex-col items-center mr-4">
            <div className="w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow" />
            {index < schedule.length - 1 && (
              <div className="flex-1 w-0.5 bg-gray-200" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-blue-600">{item.time}</div>
            <p className="mt-1 text-gray-800 whitespace-pre-wrap">{item.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
