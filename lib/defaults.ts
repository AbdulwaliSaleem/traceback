import type { Project, TestSettings } from "@/types";

// Starter "optimized" solution: sum of an array.
export const DEFAULT_OPTIMIZED_CODE = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin>>n;
    int sum=0;
    for(int i=0;i<n;i++){
        int x;
        cin>>x;
        sum+=x;
    }
    cout<<sum<<"\\n";
    return 0;
}
`;

// Starter "reference" (brute force) solution: the slow but trusted version.
export const DEFAULT_REFERENCE_CODE = `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin>>n;
    long long sum=0;
    for(int i=0;i<n;i++){
        long long x;
        cin>>x;
        sum+=x;
    }
    cout<<sum<<"\\n";    
}
`;

export const DEFAULT_SETTINGS: TestSettings = {
    generator: "array",
    testCount: 50,
    minValue: 1,
    maxValue: 1000000000,
    minLength: 1,
    maxLength: 10,
    alphabet: "abs",
    seed: "traceback",
    comparison: "exact",
}

export function createProject(name: string): Project {
    const now = Date.now();
    return {
        id: crypto.randomUUID(),
        name,
        optimizedCode: DEFAULT_OPTIMIZED_CODE,
        referenceCode: DEFAULT_REFERENCE_CODE,
        settings: { ...DEFAULT_SETTINGS },
        createdAt: now,
        updatedAt: now,
    };
}