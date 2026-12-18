import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

type AchievementStatus = '목표달성' | '목표근접' | '목표미달';

interface EvaluationResult {
  target: number;
  current: number;
  additional: number;
  expectedTotal: number;
  status: AchievementStatus;
  shortfall: number;
  excess: number;
  achievementRate: number;
}

function roundClean(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function parseNonNegativeNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

function formatManwon(value: number): string {
  return new Intl.NumberFormat('ko-KR', {
    maximumFractionDigits: 2,
  }).format(value);
}

export default function App() {
  const [targetInput, setTargetInput] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [additionalInput, setAdditionalInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const target = parseNonNegativeNumber(targetInput);
    const current = parseNonNegativeNumber(currentInput);
    const additional = parseNonNegativeNumber(additionalInput);

    if (target === null || current === null || additional === null) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    setErrorMessage('');

    const expectedTotal = roundClean(current + additional);

    let status: AchievementStatus;
    if (expectedTotal >= target) {
      status = '목표달성';
    } else if (expectedTotal * 10 >= target * 9) {
      status = '목표근접';
    } else {
      status = '목표미달';
    }

    const shortfall =
      status === '목표달성' ? 0 : roundClean(Math.max(0, target - expectedTotal));
    const excess =
      status === '목표달성' ? roundClean(Math.max(0, expectedTotal - target)) : 0;

    const achievementRate =
      target > 0 ? Math.round((expectedTotal / target) * 1000) / 10 : 100;

    setResult({
      target,
      current,
      additional,
      expectedTotal,
      status,
      shortfall,
      excess,
      achievementRate,
    });
  };

  const handleReset = () => {
    setTargetInput('');
    setCurrentInput('');
    setAdditionalInput('');
    setErrorMessage('');
    setResult(null);
  };

  const handleInputChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value);
      if (errorMessage) {
        setErrorMessage('');
      }
    };

  const getStatusStyle = (status: AchievementStatus) => {
    switch (status) {
      case '목표달성':
        return {
          banner: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          titleColor: 'text-emerald-700',
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />,
          barCurrent: 'bg-emerald-600',
          barAdditional: 'bg-emerald-400',
        };
      case '목표근접':
        return {
          banner: 'bg-amber-50 border-amber-200 text-amber-950',
          titleColor: 'text-amber-700',
          icon: <TrendingUp className="w-6 h-6 text-amber-600 shrink-0" aria-hidden="true" />,
          barCurrent: 'bg-amber-600',
          barAdditional: 'bg-amber-400',
        };
      case '목표미달':
        return {
          banner: 'bg-rose-50 border-rose-200 text-rose-950',
          titleColor: 'text-rose-700',
          icon: <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" aria-hidden="true" />,
          barCurrent: 'bg-rose-600',
          barAdditional: 'bg-rose-400',
        };
    }
  };

  const currentBarPercent =
    result && result.target > 0
      ? Math.min(100, (result.current / result.target) * 100)
      : result
        ? 100
        : 0;

  const additionalBarPercent =
    result && result.target > 0
      ? Math.min(
          Math.max(0, 100 - currentBarPercent),
          (result.additional / result.target) * 100
        )
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 맨 위 제목 줄: 왼쪽 앱 제목, 오른쪽 끝 제작자 표기 */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
            월 목표 매출 달성 판정기
          </h1>
          <span className="text-sm sm:text-base font-semibold text-slate-700 whitespace-nowrap shrink-0">
            최지훈
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* 왼쪽: 매출 입력 패널 */}
          <section
            aria-labelledby="input-section-title"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2
                id="input-section-title"
                className="text-base font-semibold text-slate-900"
              >
                매출 정보 입력
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 px-2 rounded-md hover:bg-slate-100"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                초기화
              </button>
            </div>

            <form onSubmit={handleCalculate} noValidate className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="target-revenue"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  월 매출 목표
                </label>
                <div className="relative flex items-center">
                  <input
                    id="target-revenue"
                    name="targetRevenue"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={targetInput}
                    onChange={handleInputChange(setTargetInput)}
                    placeholder="예: 1000"
                    className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-nums text-right text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span className="absolute right-3.5 text-sm font-medium text-slate-500 pointer-events-none">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="current-revenue"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  현재 달성 매출
                </label>
                <div className="relative flex items-center">
                  <input
                    id="current-revenue"
                    name="currentRevenue"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={currentInput}
                    onChange={handleInputChange(setCurrentInput)}
                    placeholder="예: 650"
                    className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-nums text-right text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span className="absolute right-3.5 text-sm font-medium text-slate-500 pointer-events-none">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="additional-revenue"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  추가 계약 매출
                </label>
                <div className="relative flex items-center">
                  <input
                    id="additional-revenue"
                    name="additionalRevenue"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={additionalInput}
                    onChange={handleInputChange(setAdditionalInput)}
                    placeholder="예: 250"
                    className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-nums text-right text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span className="absolute right-3.5 text-sm font-medium text-slate-500 pointer-events-none">
                    만원
                  </span>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                계산하기
              </button>
            </form>
          </section>

          {/* 오른쪽: 판정 결과 패널 */}
          <section
            aria-labelledby="result-section-title"
            aria-live="polite"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2
                id="result-section-title"
                className="text-base font-semibold text-slate-900"
              >
                달성 판정 결과
              </h2>
              <span className="text-xs text-slate-500">단위: 만원</span>
            </div>

            {!result ? (
              <div className="py-10 sm:py-12">
                {errorMessage ? (
                  <div className="text-center space-y-2 py-4">
                    <p className="text-base font-semibold text-rose-700">
                      {errorMessage}
                    </p>
                    <p className="text-sm text-slate-500">
                      모든 항목에 0 이상의 숫자를 입력한 뒤 다시 계산하기를 눌러 주세요.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center space-y-1.5">
                      <p className="text-base font-medium text-slate-700">
                        매출 항목을 입력하고 계산하기 버튼을 눌러 주세요
                      </p>
                      <p className="text-sm text-slate-500">
                        예상 총 매출을 산출하여 목표 달성 여부를 즉시 판정합니다.
                      </p>
                    </div>

                    <div className="pt-6 border-t border-slate-100">
                      <h3 className="text-xs font-semibold text-slate-500 mb-3">
                        판정 기준 안내
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                          <div className="font-semibold text-emerald-700">목표달성</div>
                          <div className="mt-1 text-xs text-slate-600">
                            예상 총 매출이 월 매출 목표 이상
                          </div>
                        </div>
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                          <div className="font-semibold text-amber-700">목표근접</div>
                          <div className="mt-1 text-xs text-slate-600">
                            월 매출 목표의 90% 이상 ~ 100% 미만
                          </div>
                        </div>
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                          <div className="font-semibold text-rose-700">목표미달</div>
                          <div className="mt-1 text-xs text-slate-600">
                            월 매출 목표의 90% 미만
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              (() => {
                const style = getStatusStyle(result.status);
                return (
                  <div className="mt-5 space-y-6">
                    {/* 판정 상태 배너 */}
                    <div
                      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl border ${style.banner}`}
                    >
                      <div className="flex items-center gap-3">
                        {style.icon}
                        <div>
                          <div className={`text-xl font-bold ${style.titleColor}`}>
                            {result.status}
                          </div>
                          {result.status !== '목표달성' ? (
                            <p className="text-sm font-semibold mt-0.5">
                              목표까지 {formatManwon(result.shortfall)}만원 부족
                            </p>
                          ) : (
                            <p className="text-sm font-medium text-emerald-800 mt-0.5">
                              {result.excess > 0
                                ? `목표를 ${formatManwon(result.excess)}만원 초과하여 달성했습니다`
                                : '월 매출 목표를 정확히 달성했습니다'}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="sm:text-right pl-9 sm:pl-0">
                        <div className="text-xs font-medium opacity-75">목표 달성률</div>
                        <div className="text-2xl font-bold font-mono-nums">
                          {result.achievementRate.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    {/* 달성률 진행 바 */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <div className="flex items-center gap-4">
                          <span className="inline-flex items-center gap-1.5">
                            <span className={`w-2.5 h-2.5 rounded-sm ${style.barCurrent}`} />
                            현재 달성 매출
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className={`w-2.5 h-2.5 rounded-sm ${style.barAdditional}`} />
                            추가 계약 매출
                          </span>
                        </div>
                        <span className="font-mono-nums text-slate-500">
                          90% 근접 기준 · 100% 목표
                        </span>
                      </div>

                      <div className="relative h-3.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/80">
                        <div
                          className="h-full flex transition-all duration-300"
                          style={{ width: '100%' }}
                        >
                          <div
                            className={`h-full ${style.barCurrent} transition-all duration-300`}
                            style={{ width: `${currentBarPercent}%` }}
                          />
                          <div
                            className={`h-full ${style.barAdditional} transition-all duration-300`}
                            style={{ width: `${additionalBarPercent}%` }}
                          />
                        </div>
                        {/* 90% 기준선 */}
                        <div
                          aria-hidden="true"
                          className="absolute top-0 bottom-0 w-px bg-slate-900/40"
                          style={{ left: '90%' }}
                        />
                      </div>
                    </div>

                    {/* 핵심 금액 요약 */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100">
                      <div>
                        <div className="text-xs font-medium text-slate-500">
                          월 매출 목표
                        </div>
                        <div className="mt-1 text-lg font-bold font-mono-nums text-slate-900">
                          {formatManwon(result.target)}만원
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-500">
                          예상 총 매출
                        </div>
                        <div className="mt-1 text-lg font-bold font-mono-nums text-slate-900">
                          {formatManwon(result.expectedTotal)}만원
                        </div>
                      </div>

                      <div>
                        {result.status !== '목표달성' ? (
                          <>
                            <div className="text-xs font-medium text-slate-500">
                              목표 부족액
                            </div>
                            <div className="mt-1 text-lg font-bold font-mono-nums text-rose-700">
                              {formatManwon(result.shortfall)}만원
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="text-xs font-medium text-slate-500">
                              초과 달성액
                            </div>
                            <div className="mt-1 text-lg font-bold font-mono-nums text-emerald-700">
                              +{formatManwon(result.excess)}만원
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* 산출 내역 표 */}
                    <div className="pt-5 border-t border-slate-100">
                      <h3 className="text-xs font-semibold text-slate-500 mb-3">
                        예상 총 매출 산출 내역
                      </h3>
                      <dl className="divide-y divide-slate-100 text-sm">
                        <div className="py-2 flex items-center justify-between">
                          <dt className="text-slate-600">현재 달성 매출</dt>
                          <dd className="font-mono-nums font-medium text-slate-900">
                            {formatManwon(result.current)}만원
                          </dd>
                        </div>
                        <div className="py-2 flex items-center justify-between">
                          <dt className="text-slate-600">추가 계약 매출</dt>
                          <dd className="font-mono-nums font-medium text-slate-900">
                            + {formatManwon(result.additional)}만원
                          </dd>
                        </div>
                        <div className="py-2.5 flex items-center justify-between font-semibold">
                          <dt className="text-slate-900">예상 총 매출</dt>
                          <dd className="font-mono-nums text-blue-700">
                            {formatManwon(result.expectedTotal)}만원
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                );
              })()
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
