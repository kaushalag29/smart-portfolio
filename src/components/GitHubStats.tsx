'use client'

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Book, Star, Users, UserPlus } from 'lucide-react';
interface GitHubRepo {
  name: string;
  stargazers_count?: number;
  language?: string | null;
}

interface RepoData {
  name: string;
  stargazers_count: number;
  language: string;
}

interface LanguageData {
  name: string;
  value: number;
}

interface UserData {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  public_gists: number;
  created_at: string;
  bio: string | null;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const GitHubStats: React.FC = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [repos, setRepos] = useState<RepoData[]>([]);
  const [languages, setLanguages] = useState<LanguageData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGitHubData = async () => {
      try {
        const res = await fetch('/api/github/profile');
        if (!res.ok) throw new Error(`GitHub API route responded ${res.status}`);
        const { user, repos: repoList }: { user: UserData; repos: GitHubRepo[] } = await res.json();
        setUserData(user);

        setRepos(repoList.map((repo: GitHubRepo): RepoData => ({
          name: repo.name,
          stargazers_count: repo.stargazers_count ?? 0,
          language: repo.language ?? ''
        })));

        const languageCounts: { [key: string]: number } = {};
        repoList.forEach((repo: GitHubRepo) => {
          if (repo.language) {
            languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
          }
        });

        const languageData = Object.entries(languageCounts)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5);

        setLanguages(languageData);
      } catch (err) {
        setError('Failed to fetch GitHub data');
        console.error('Error fetching GitHub data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGitHubData();
  }, []);

  if (loading) return null;
  if (error) return <div className="text-red-400">{error}</div>;

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const stats = [
    { label: 'Repositories', value: userData?.public_repos || 0, icon: <Book className="w-5 h-5 text-blue-400" /> },
    { label: 'Stars', value: totalStars, icon: <Star className="w-5 h-5 text-yellow-400" /> },
    { label: 'Followers', value: userData?.followers || 0, icon: <Users className="w-5 h-5 text-green-400" /> },
    { label: 'Following', value: userData?.following || 0, icon: <UserPlus className="w-5 h-5 text-purple-400" /> }
  ];

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#151B28] rounded-lg p-4 h-full transition-colors">
      <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-blue-600 mb-4">
        GitHub Stats
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className="bg-gray-50 dark:bg-[#1E2330] rounded-lg p-3 transition-colors hover:bg-gray-100 dark:hover:bg-[#252B3B]"
          >
            <div className="flex flex-col items-center gap-1.5">
              <div className="text-gray-400 dark:text-gray-500">
                {stat.icon}
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-gray-200">
                {stat.value}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-gray-50 dark:bg-[#1E2330] rounded-lg p-3 md:p-4 transition-colors overflow-hidden">
        <h3 className="text-base font-semibold text-transparent bg-clip-text bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 dark:from-green-400 dark:via-blue-400 dark:to-purple-400 mb-3">
          Most Used Languages
        </h3>
        {/* Desktop View: donut chart with a legend. Labels sit in the legend, not
            around the chart, so names are never cut off; when the card is narrow
            (e.g. with the chat panel open) the legend wraps below the chart. */}
        <div className="hidden md:flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <div className="h-[128px] w-[128px] flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languages}
                  cx="50%"
                  cy="50%"
                  innerRadius={34}
                  outerRadius={60}
                  paddingAngle={2}
                  stroke="none"
                  dataKey="value"
                  nameKey="name"
                  isAnimationActive={false}
                >
                  {languages.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    const total = languages.reduce((sum, l) => sum + l.value, 0);
                    return [`${((value / total) * 100).toFixed(0)}%`, name];
                  }}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    borderRadius: '8px',
                    color: '#1f2937',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="flex-1 min-w-[150px] space-y-2">
            {languages.map((lang, index) => {
              const total = languages.reduce((sum, l) => sum + l.value, 0);
              return (
                <li key={lang.name} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="whitespace-nowrap text-gray-900 dark:text-gray-200">{lang.name}</span>
                  </span>
                  <span className="flex-shrink-0 font-semibold text-gray-600 dark:text-gray-400">
                    {((lang.value / total) * 100).toFixed(0)}%
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        {/* Mobile View: Horizontal Bar Chart */}
        <div className="md:hidden space-y-2.5">
          {languages.map((lang, index) => {
            const total = languages.reduce((sum, l) => sum + l.value, 0);
            const percentage = ((lang.value / total) * 100).toFixed(1);
            return (
              <div key={lang.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-sm flex-shrink-0 shadow-sm" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="font-medium text-gray-900 dark:text-gray-200">{lang.name}</span>
                  </div>
                  <span className="text-gray-600 dark:text-gray-400 font-semibold">{percentage}%</span>
                </div>
                <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* JEE Rankings Card */}
      <div className="mt-4 bg-gray-50 dark:bg-[#1E2330] rounded-lg p-4 transition-colors">
        <div className="flex items-center">
          <Image
            src="/JEE.png"
            alt="JEE logo"
            width={60}
            height={60}
            className="rounded mr-3 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-red-600 to-orange-800 dark:from-orange-400 dark:via-red-400 dark:to-orange-600">JEE All India Rankings (2016)</h3>
            </div>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className="text-md px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">Main - 11491</span>
              <span className="text-md px-4 py-1.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-medium">Advanced - 5933</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GitHubStats;