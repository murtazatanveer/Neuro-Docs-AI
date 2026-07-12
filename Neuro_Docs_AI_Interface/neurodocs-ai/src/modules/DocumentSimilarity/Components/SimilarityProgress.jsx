const SimilarityProgress = ({ percentage, label }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      {/* Circular Chart */}
      <div className="relative w-32 h-32">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            className="text-light-border dark:text-dark-border"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="64"
            cy="64"
          />
          {/* Progress Circle */}
          <circle
            className="text-primary-accent transition-all duration-1000 ease-out"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="64"
            cy="64"
          />
        </svg>

        {/* Percentage Text (Centered inside) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pb-6">
          <span className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary">
            {percentage}%
          </span>
        </div>
      </div>

      {/* Label Text (Moved outside and below) */}
      <span className="mt-3 text-sm text-light-text-secondary dark:text-dark-text-secondary font-medium">
        {label}
      </span>
    </div>
  );
};

export default SimilarityProgress;
