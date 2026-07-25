import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { ErrorResponse, HairAnalysisRequest, HairAnalysisResult, HealthStatus } from "./api.schemas";
import { customFetch } from "../custom-fetch";
import type { ErrorType, BodyType } from "../custom-fetch";
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
/**
 * Returns server health status
 * @summary Health check
 */
export declare const getHealthCheckUrl: () => string;
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * Accepts base64-encoded hair photos and a user profile, returns AI-generated hair analysis
 * @summary Analyze hair photos with AI
 */
export declare const getAnalyzeHairUrl: () => string;
export declare const analyzeHair: (hairAnalysisRequest: HairAnalysisRequest, options?: RequestInit) => Promise<HairAnalysisResult>;
export declare const getAnalyzeHairMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof analyzeHair>>, TError, {
        data: BodyType<HairAnalysisRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof analyzeHair>>, TError, {
    data: BodyType<HairAnalysisRequest>;
}, TContext>;
export type AnalyzeHairMutationResult = NonNullable<Awaited<ReturnType<typeof analyzeHair>>>;
export type AnalyzeHairMutationBody = BodyType<HairAnalysisRequest>;
export type AnalyzeHairMutationError = ErrorType<ErrorResponse>;
/**
 * @summary Analyze hair photos with AI
 */
export declare const useAnalyzeHair: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof analyzeHair>>, TError, {
        data: BodyType<HairAnalysisRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof analyzeHair>>, TError, {
    data: BodyType<HairAnalysisRequest>;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map