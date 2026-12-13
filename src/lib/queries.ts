import { queryOptions } from "@tanstack/react-query";
import { listEnquiries, listQuotations, listTravel, listCampaigns } from "./data.functions";

export const enquiriesQuery = queryOptions({ queryKey: ["enquiries"], queryFn: () => listEnquiries() });
export const quotationsQuery = queryOptions({ queryKey: ["quotations"], queryFn: () => listQuotations() });
export const travelQuery = queryOptions({ queryKey: ["travel"], queryFn: () => listTravel() });
export const campaignsQuery = queryOptions({ queryKey: ["campaigns"], queryFn: () => listCampaigns() });
