const TAKEN_POLICY_NUMBERS = ['POL001', 'POL002', 'POL123', 'POL999'];

export async function checkPolicyNumberUnique(
  policyNumber: string
): Promise<{ isUnique: boolean; message?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const isUnique = !TAKEN_POLICY_NUMBERS.includes(policyNumber.toUpperCase());

  return {
    isUnique,
    message: isUnique ? undefined : `Policy number "${policyNumber}" already exists`,
  };
}
