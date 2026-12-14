export type HomeFeatureIconKey = "members" | "bills" | "payment";

export interface HomeFeatureDescriptor {
  id: HomeFeatureIconKey;
  titleKey:
    | "featureMembersTitle"
    | "featureBillsTitle"
    | "featurePaymentTitle";
  descKey: "featureMembersDesc" | "featureBillsDesc" | "featurePaymentDesc";
}

export const HOME_FEATURE_ITEMS: ReadonlyArray<HomeFeatureDescriptor> = [
  {
    id: "members",
    titleKey: "featureMembersTitle",
    descKey: "featureMembersDesc",
  },
  {
    id: "bills",
    titleKey: "featureBillsTitle",
    descKey: "featureBillsDesc",
  },
  {
    id: "payment",
    titleKey: "featurePaymentTitle",
    descKey: "featurePaymentDesc",
  },
] as const;
