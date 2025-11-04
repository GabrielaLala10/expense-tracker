import React, { useState } from "react";
import {
  FaAward,
  FaBullseye,
  FaChartBar,
  FaChartLine,
  FaCheckCircle,
  FaClipboardList,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaMedal,
  FaRobot,
  FaTrophy,
  FaChevronUp,
  FaChevronDown,
} from "react-icons/fa";

const BudgetInsightsCard = ({ insights, isLoading }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (isLoading) {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-700 rounded w-1/3"></div>
          <div className="h-20 bg-gray-700 rounded"></div>
          <div className="h-32 bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  if (!insights) return null;

  const getHealthStatusColor = (status) => {
    switch (status) {
      case "Good":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "Warning":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "Critical":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const HealthStatusIcon = ({ status }) => {
    switch (status) {
      case "Good":
        return <FaCheckCircle className="inline mr-2" />;
      case "Warning":
        return <FaExclamationTriangle className="inline mr-2" />;
      case "Critical":
        return <FaExclamationCircle className="inline mr-2" />;
      default:
        return <FaChartBar className="inline mr-2" />;
    }
  };

  const getProgressBarColor = (percentage) => {
    if (percentage >= 90) return "bg-red-500";
    if (percentage >= 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  const RankIcon = ({ index }) => {
    const iconClass = "text-yellow-400 inline";
    switch (index) {
      case 0:
        return <FaTrophy className={iconClass} />;
      case 1:
        return <FaMedal className={iconClass} />;
      case 2:
        return <FaAward className={iconClass} />;
      default:
        return <FaChartBar className={iconClass} />;
    }
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700 overflow-hidden">
      <button onClick={() => setIsExpanded(!isExpanded)} className="w-full flex items-center justify-between p-6 hover:bg-gray-700/30 transition-colors">
        <div className="flex items-center gap-3">
          <FaChartLine className="text-blue-400" />
          <h3 className="text-xl font-semibold text-white">AI Budget Insights</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getHealthStatusColor(insights.healthStatus)}`}>
            <HealthStatusIcon status={insights.healthStatus} />
            {insights.healthStatus}
          </span>
          {isExpanded ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
        </div>
      </button>

      {isExpanded && (
        <div className="p-6 pt-6 space-y-6 border-t border-gray-700">
          {insights.overview && (
            <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-400 mb-2 flex items-center gap-2">
                <FaClipboardList />
                Overview
              </h4>
              <p className="text-gray-300 leading-relaxed">{insights.overview}</p>
            </div>
          )}

          {insights.analytics && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Total Budget</p>
                <p className="text-xl font-bold text-white">${insights.analytics.totalBudget?.toFixed(2)}</p>
              </div>
              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Total Spent</p>
                <p className="text-xl font-bold text-white">${insights.analytics.totalSpent?.toFixed(2)}</p>
              </div>
              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Daily Burn Rate</p>
                <p className="text-xl font-bold text-white">${insights.analytics.dailyBurnRate}/day</p>
              </div>
              {insights.analytics.daysOfBudgetRemaining && (
                <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Days Remaining</p>
                  <p className="text-xl font-bold text-white">{insights.analytics.daysOfBudgetRemaining} days</p>
                </div>
              )}
            </div>
          )}

          {insights.analytics && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-300">Budget Used</span>
                <span className="text-sm font-semibold text-white">{insights.analytics.percentageUsed}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(parseFloat(insights.analytics.percentageUsed))}`}
                  style={{
                    width: `${Math.min(parseFloat(insights.analytics.percentageUsed), 100)}%`,
                  }}></div>
              </div>
              <p className="text-xs text-gray-400 mt-1">${insights.analytics.remainingBudget?.toFixed(2)} remaining</p>
            </div>
          )}

          {insights.topCategories && insights.topCategories.length > 0 && (
            <div>
              <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                <FaChartBar />
                Top Spending Categories
              </h4>
              <div className="space-y-3">
                {insights.topCategories.map((cat, index) => (
                  <div key={index} className="bg-gray-700/30 border border-gray-600 p-4 rounded-lg hover:bg-gray-700/40 transition-colors">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-white flex items-center gap-2">
                        <RankIcon index={index} />
                        {cat.category}
                      </span>
                      <span className="text-white font-bold text-lg">${cat.amount?.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed">{cat.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights.keyRecommendation && (
            <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/30 p-4 rounded-lg">
              <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                <FaBullseye />
                Key Recommendation
              </h4>
              <p className="text-gray-300 leading-relaxed">{insights.keyRecommendation}</p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-700">
            <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-2">
              <FaRobot />
              AI-powered analysis • Updated in real-time based on your spending patterns
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetInsightsCard;
