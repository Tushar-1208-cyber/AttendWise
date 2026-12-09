import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { BottomNav, NavTab } from './components/BottomNav';
import { DeviceFrame } from './components/DeviceFrame';
import { INITIAL_REQUESTS, INITIAL_SUBJECTS } from './data/mockData';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { HomeScreen } from './screens/HomeScreen';
import { ImpactPreviewScreen } from './screens/ImpactPreviewScreen';
import { LeaveRequestScreen } from './screens/LeaveRequestScreen';
import { PlanLeaveScreen } from './screens/PlanLeaveScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RecoveryPlanScreen } from './screens/RecoveryPlanScreen';
import { RequestsScreen } from './screens/RequestsScreen';
import { SplashOverlay } from './screens/SplashOverlay';
import { LeaveRequestItem } from './types/attendance';

type PlanSubScreen = 'calendar' | 'impact' | 'recovery' | 'request';

interface PrototypeShellProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

function PrototypeShell({ isDark, onToggleTheme }: PrototypeShellProps) {
  const [showSplash, setShowSplash] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [planSubScreen, setPlanSubScreen] = useState<PlanSubScreen>('calendar');

  const [selectedDates, setSelectedDates] = useState<string[]>([
    '2026-12-10',
    '2026-12-11',
  ]);
  const [requests, setRequests] = useState<LeaveRequestItem[]>(INITIAL_REQUESTS);

  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  const pendingRequestsCount = requests.filter(
    (r) => r.stage === 'Sent' || r.stage === 'Faculty reviewing'
  ).length;

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'plan') {
      setPlanSubScreen('calendar');
    }
  };

  const handlePlanLeaveFromHome = () => {
    setShowTooltip(false);
    setActiveTab('plan');
    setPlanSubScreen('calendar');
  };

  const handleApplyAlternative = (dates: string[]) => {
    setSelectedDates(dates);
    setPlanSubScreen('impact');
  };

  const handleSubmitRequest = (newReq: LeaveRequestItem) => {
    setRequests((prev) => [newReq, ...prev]);
    setSelectedDates([]);
    setPlanSubScreen('calendar');
    setActiveTab('requests');
  };

  const handleNudgeMentor = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              stage: r.stage === 'Sent' ? 'Faculty reviewing' : r.stage,
              reviewedAt: r.reviewedAt ?? 'Just now',
              lastNudgedAt: Date.now(),
            }
          : r
      )
    );
  };

  const handleSimulateLoading = () => {
    setHasError(false);
    setIsLoading(true);
    setActiveTab('home');
    setTimeout(() => setIsLoading(false), 1200);
  };

  const handleSimulateError = () => {
    setIsLoading(false);
    setHasError(true);
    setActiveTab('home');
  };

  const handleLoadPreset = (preset: 'safe' | 'risk') => {
    if (preset === 'safe') {
      setSelectedDates(['2026-12-11']); // Friday only -> all safe
    } else {
      setSelectedDates(['2026-12-10']); // Thursday -> DBMS, OS, Maths all drop below 75%
    }
    setActiveTab('plan');
    setPlanSubScreen('impact');
  };

  return (
    <DeviceFrame isDark={isDark} onToggleTheme={onToggleTheme} isOffline={isOffline}>
      <SplashOverlay showSplash={showSplash} onFinishSplash={() => setShowSplash(false)} />

      {activeTab === 'home' && (
        <HomeScreen
          subjects={INITIAL_SUBJECTS}
          isLoading={isLoading}
          hasError={hasError}
          onRetry={() => {
            setHasError(false);
            handleSimulateLoading();
          }}
          onPlanLeave={handlePlanLeaveFromHome}
          showTooltip={showTooltip}
          onDismissTooltip={() => setShowTooltip(false)}
        />
      )}

      {activeTab === 'plan' && planSubScreen === 'calendar' && (
        <PlanLeaveScreen
          subjects={INITIAL_SUBJECTS}
          selectedDates={selectedDates}
          onChangeDates={setSelectedDates}
          onSeeImpact={() => setPlanSubScreen('impact')}
        />
      )}

      {activeTab === 'plan' && planSubScreen === 'impact' && (
        <ImpactPreviewScreen
          subjects={INITIAL_SUBJECTS}
          selectedDates={selectedDates}
          onAdjustDates={() => setPlanSubScreen('calendar')}
          onGetRecoveryPlan={() => setPlanSubScreen('recovery')}
          onProceedToRequest={() => setPlanSubScreen('request')}
        />
      )}

      {activeTab === 'plan' && planSubScreen === 'recovery' && (
        <RecoveryPlanScreen
          subjects={INITIAL_SUBJECTS}
          selectedDates={selectedDates}
          onBack={() => setPlanSubScreen('impact')}
          onApplyAlternative={handleApplyAlternative}
          onContinueToRequest={() => setPlanSubScreen('request')}
        />
      )}

      {activeTab === 'plan' && planSubScreen === 'request' && (
        <LeaveRequestScreen
          subjects={INITIAL_SUBJECTS}
          selectedDates={selectedDates}
          onBack={() => setPlanSubScreen('impact')}
          onSubmitRequest={handleSubmitRequest}
        />
      )}

      {activeTab === 'requests' && (
        <RequestsScreen
          requests={requests}
          onNudgeMentor={handleNudgeMentor}
          onPlanNew={() => {
            setActiveTab('plan');
            setPlanSubScreen('calendar');
          }}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileScreen
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          isOffline={isOffline}
          onToggleOffline={() => setIsOffline((o) => !o)}
          onSimulateLoading={handleSimulateLoading}
          onSimulateError={handleSimulateError}
          onLoadPreset={handleLoadPreset}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        plannedDaysCount={selectedDates.length}
        pendingRequestsCount={pendingRequestsCount}
      />
    </DeviceFrame>
  );
}

export function App() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <PrototypeShell
                isDark={isDark}
                onToggleTheme={() => setIsDark((d) => !d)}
              />
            }
          />
          <Route
            path="/case-study"
            element={
              <CaseStudyPage
                isDark={isDark}
                onToggleTheme={() => setIsDark((d) => !d)}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
