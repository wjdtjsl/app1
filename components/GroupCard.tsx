import React from 'react';
import { Group } from '../types';

interface GroupCardProps {
  group: Group;
  delay: number;
}

const GroupCard: React.FC<GroupCardProps> = ({ group, delay }) => {
  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="bg-slate-50 border-b border-slate-100 p-4">
        <h3 className="text-lg font-bold text-indigo-900 truncate" title={group.name}>
          {group.name}
        </h3>
        <span className="text-xs text-slate-500 font-medium">{group.members.length}명</span>
      </div>
      <div className="p-4">
        <div className="flex flex-wrap gap-2">
          {group.members.map((member) => (
            <span 
              key={member}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 font-bold text-sm border border-indigo-100"
            >
              {member}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GroupCard;