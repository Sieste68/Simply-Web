import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type LignesFactureModel = runtime.Types.Result.DefaultSelection<Prisma.$LignesFacturePayload>;
export type AggregateLignesFacture = {
    _count: LignesFactureCountAggregateOutputType | null;
    _avg: LignesFactureAvgAggregateOutputType | null;
    _sum: LignesFactureSumAggregateOutputType | null;
    _min: LignesFactureMinAggregateOutputType | null;
    _max: LignesFactureMaxAggregateOutputType | null;
};
export type LignesFactureAvgAggregateOutputType = {
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesFactureSumAggregateOutputType = {
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesFactureMinAggregateOutputType = {
    PK_UUID: string | null;
    FactureUUID: string | null;
    CodeActivite: string | null;
    Description: string | null;
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesFactureMaxAggregateOutputType = {
    PK_UUID: string | null;
    FactureUUID: string | null;
    CodeActivite: string | null;
    Description: string | null;
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesFactureCountAggregateOutputType = {
    PK_UUID: number;
    FactureUUID: number;
    CodeActivite: number;
    Description: number;
    Quantite: number;
    MontantHT: number;
    TauxTVA: number;
    _all: number;
};
export type LignesFactureAvgAggregateInputType = {
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesFactureSumAggregateInputType = {
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesFactureMinAggregateInputType = {
    PK_UUID?: true;
    FactureUUID?: true;
    CodeActivite?: true;
    Description?: true;
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesFactureMaxAggregateInputType = {
    PK_UUID?: true;
    FactureUUID?: true;
    CodeActivite?: true;
    Description?: true;
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesFactureCountAggregateInputType = {
    PK_UUID?: true;
    FactureUUID?: true;
    CodeActivite?: true;
    Description?: true;
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
    _all?: true;
};
export type LignesFactureAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesFactureWhereInput;
    orderBy?: Prisma.LignesFactureOrderByWithRelationInput | Prisma.LignesFactureOrderByWithRelationInput[];
    cursor?: Prisma.LignesFactureWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | LignesFactureCountAggregateInputType;
    _avg?: LignesFactureAvgAggregateInputType;
    _sum?: LignesFactureSumAggregateInputType;
    _min?: LignesFactureMinAggregateInputType;
    _max?: LignesFactureMaxAggregateInputType;
};
export type GetLignesFactureAggregateType<T extends LignesFactureAggregateArgs> = {
    [P in keyof T & keyof AggregateLignesFacture]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateLignesFacture[P]> : Prisma.GetScalarType<T[P], AggregateLignesFacture[P]>;
};
export type LignesFactureGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesFactureWhereInput;
    orderBy?: Prisma.LignesFactureOrderByWithAggregationInput | Prisma.LignesFactureOrderByWithAggregationInput[];
    by: Prisma.LignesFactureScalarFieldEnum[] | Prisma.LignesFactureScalarFieldEnum;
    having?: Prisma.LignesFactureScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: LignesFactureCountAggregateInputType | true;
    _avg?: LignesFactureAvgAggregateInputType;
    _sum?: LignesFactureSumAggregateInputType;
    _min?: LignesFactureMinAggregateInputType;
    _max?: LignesFactureMaxAggregateInputType;
};
export type LignesFactureGroupByOutputType = {
    PK_UUID: string;
    FactureUUID: string | null;
    CodeActivite: string;
    Description: string;
    Quantite: number;
    MontantHT: runtime.Decimal;
    TauxTVA: runtime.Decimal;
    _count: LignesFactureCountAggregateOutputType | null;
    _avg: LignesFactureAvgAggregateOutputType | null;
    _sum: LignesFactureSumAggregateOutputType | null;
    _min: LignesFactureMinAggregateOutputType | null;
    _max: LignesFactureMaxAggregateOutputType | null;
};
export type GetLignesFactureGroupByPayload<T extends LignesFactureGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<LignesFactureGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof LignesFactureGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], LignesFactureGroupByOutputType[P]> : Prisma.GetScalarType<T[P], LignesFactureGroupByOutputType[P]>;
}>>;
export type LignesFactureWhereInput = {
    AND?: Prisma.LignesFactureWhereInput | Prisma.LignesFactureWhereInput[];
    OR?: Prisma.LignesFactureWhereInput[];
    NOT?: Prisma.LignesFactureWhereInput | Prisma.LignesFactureWhereInput[];
    PK_UUID?: Prisma.StringFilter<"LignesFacture"> | string;
    FactureUUID?: Prisma.StringNullableFilter<"LignesFacture"> | string | null;
    CodeActivite?: Prisma.StringFilter<"LignesFacture"> | string;
    Description?: Prisma.StringFilter<"LignesFacture"> | string;
    Quantite?: Prisma.IntFilter<"LignesFacture"> | number;
    MontantHT?: Prisma.DecimalFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneFacture?: Prisma.XOR<Prisma.FacturesNullableScalarRelationFilter, Prisma.FacturesWhereInput> | null;
};
export type LignesFactureOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    oneFacture?: Prisma.FacturesOrderByWithRelationInput;
};
export type LignesFactureWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.LignesFactureWhereInput | Prisma.LignesFactureWhereInput[];
    OR?: Prisma.LignesFactureWhereInput[];
    NOT?: Prisma.LignesFactureWhereInput | Prisma.LignesFactureWhereInput[];
    FactureUUID?: Prisma.StringNullableFilter<"LignesFacture"> | string | null;
    CodeActivite?: Prisma.StringFilter<"LignesFacture"> | string;
    Description?: Prisma.StringFilter<"LignesFacture"> | string;
    Quantite?: Prisma.IntFilter<"LignesFacture"> | number;
    MontantHT?: Prisma.DecimalFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneFacture?: Prisma.XOR<Prisma.FacturesNullableScalarRelationFilter, Prisma.FacturesWhereInput> | null;
}, "PK_UUID">;
export type LignesFactureOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    _count?: Prisma.LignesFactureCountOrderByAggregateInput;
    _avg?: Prisma.LignesFactureAvgOrderByAggregateInput;
    _max?: Prisma.LignesFactureMaxOrderByAggregateInput;
    _min?: Prisma.LignesFactureMinOrderByAggregateInput;
    _sum?: Prisma.LignesFactureSumOrderByAggregateInput;
};
export type LignesFactureScalarWhereWithAggregatesInput = {
    AND?: Prisma.LignesFactureScalarWhereWithAggregatesInput | Prisma.LignesFactureScalarWhereWithAggregatesInput[];
    OR?: Prisma.LignesFactureScalarWhereWithAggregatesInput[];
    NOT?: Prisma.LignesFactureScalarWhereWithAggregatesInput | Prisma.LignesFactureScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"LignesFacture"> | string;
    FactureUUID?: Prisma.StringNullableWithAggregatesFilter<"LignesFacture"> | string | null;
    CodeActivite?: Prisma.StringWithAggregatesFilter<"LignesFacture"> | string;
    Description?: Prisma.StringWithAggregatesFilter<"LignesFacture"> | string;
    Quantite?: Prisma.IntWithAggregatesFilter<"LignesFacture"> | number;
    MontantHT?: Prisma.DecimalWithAggregatesFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalWithAggregatesFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureCreateInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneFacture?: Prisma.FacturesCreateNestedOneWithoutAllLignesFacturesInput;
};
export type LignesFactureUncheckedCreateInput = {
    PK_UUID: string;
    FactureUUID?: string | null;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneFacture?: Prisma.FacturesUpdateOneWithoutAllLignesFacturesNestedInput;
};
export type LignesFactureUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    FactureUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureCreateManyInput = {
    PK_UUID: string;
    FactureUUID?: string | null;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    FactureUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureListRelationFilter = {
    every?: Prisma.LignesFactureWhereInput;
    some?: Prisma.LignesFactureWhereInput;
    none?: Prisma.LignesFactureWhereInput;
};
export type LignesFactureOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type LignesFactureCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesFactureAvgOrderByAggregateInput = {
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesFactureMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesFactureMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesFactureSumOrderByAggregateInput = {
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesFactureCreateNestedManyWithoutOneFactureInput = {
    create?: Prisma.XOR<Prisma.LignesFactureCreateWithoutOneFactureInput, Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput> | Prisma.LignesFactureCreateWithoutOneFactureInput[] | Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput | Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput[];
    createMany?: Prisma.LignesFactureCreateManyOneFactureInputEnvelope;
    connect?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
};
export type LignesFactureUncheckedCreateNestedManyWithoutOneFactureInput = {
    create?: Prisma.XOR<Prisma.LignesFactureCreateWithoutOneFactureInput, Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput> | Prisma.LignesFactureCreateWithoutOneFactureInput[] | Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput | Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput[];
    createMany?: Prisma.LignesFactureCreateManyOneFactureInputEnvelope;
    connect?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
};
export type LignesFactureUpdateManyWithoutOneFactureNestedInput = {
    create?: Prisma.XOR<Prisma.LignesFactureCreateWithoutOneFactureInput, Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput> | Prisma.LignesFactureCreateWithoutOneFactureInput[] | Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput | Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput[];
    upsert?: Prisma.LignesFactureUpsertWithWhereUniqueWithoutOneFactureInput | Prisma.LignesFactureUpsertWithWhereUniqueWithoutOneFactureInput[];
    createMany?: Prisma.LignesFactureCreateManyOneFactureInputEnvelope;
    set?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    disconnect?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    delete?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    connect?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    update?: Prisma.LignesFactureUpdateWithWhereUniqueWithoutOneFactureInput | Prisma.LignesFactureUpdateWithWhereUniqueWithoutOneFactureInput[];
    updateMany?: Prisma.LignesFactureUpdateManyWithWhereWithoutOneFactureInput | Prisma.LignesFactureUpdateManyWithWhereWithoutOneFactureInput[];
    deleteMany?: Prisma.LignesFactureScalarWhereInput | Prisma.LignesFactureScalarWhereInput[];
};
export type LignesFactureUncheckedUpdateManyWithoutOneFactureNestedInput = {
    create?: Prisma.XOR<Prisma.LignesFactureCreateWithoutOneFactureInput, Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput> | Prisma.LignesFactureCreateWithoutOneFactureInput[] | Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput | Prisma.LignesFactureCreateOrConnectWithoutOneFactureInput[];
    upsert?: Prisma.LignesFactureUpsertWithWhereUniqueWithoutOneFactureInput | Prisma.LignesFactureUpsertWithWhereUniqueWithoutOneFactureInput[];
    createMany?: Prisma.LignesFactureCreateManyOneFactureInputEnvelope;
    set?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    disconnect?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    delete?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    connect?: Prisma.LignesFactureWhereUniqueInput | Prisma.LignesFactureWhereUniqueInput[];
    update?: Prisma.LignesFactureUpdateWithWhereUniqueWithoutOneFactureInput | Prisma.LignesFactureUpdateWithWhereUniqueWithoutOneFactureInput[];
    updateMany?: Prisma.LignesFactureUpdateManyWithWhereWithoutOneFactureInput | Prisma.LignesFactureUpdateManyWithWhereWithoutOneFactureInput[];
    deleteMany?: Prisma.LignesFactureScalarWhereInput | Prisma.LignesFactureScalarWhereInput[];
};
export type LignesFactureCreateWithoutOneFactureInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUncheckedCreateWithoutOneFactureInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureCreateOrConnectWithoutOneFactureInput = {
    where: Prisma.LignesFactureWhereUniqueInput;
    create: Prisma.XOR<Prisma.LignesFactureCreateWithoutOneFactureInput, Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput>;
};
export type LignesFactureCreateManyOneFactureInputEnvelope = {
    data: Prisma.LignesFactureCreateManyOneFactureInput | Prisma.LignesFactureCreateManyOneFactureInput[];
    skipDuplicates?: boolean;
};
export type LignesFactureUpsertWithWhereUniqueWithoutOneFactureInput = {
    where: Prisma.LignesFactureWhereUniqueInput;
    update: Prisma.XOR<Prisma.LignesFactureUpdateWithoutOneFactureInput, Prisma.LignesFactureUncheckedUpdateWithoutOneFactureInput>;
    create: Prisma.XOR<Prisma.LignesFactureCreateWithoutOneFactureInput, Prisma.LignesFactureUncheckedCreateWithoutOneFactureInput>;
};
export type LignesFactureUpdateWithWhereUniqueWithoutOneFactureInput = {
    where: Prisma.LignesFactureWhereUniqueInput;
    data: Prisma.XOR<Prisma.LignesFactureUpdateWithoutOneFactureInput, Prisma.LignesFactureUncheckedUpdateWithoutOneFactureInput>;
};
export type LignesFactureUpdateManyWithWhereWithoutOneFactureInput = {
    where: Prisma.LignesFactureScalarWhereInput;
    data: Prisma.XOR<Prisma.LignesFactureUpdateManyMutationInput, Prisma.LignesFactureUncheckedUpdateManyWithoutOneFactureInput>;
};
export type LignesFactureScalarWhereInput = {
    AND?: Prisma.LignesFactureScalarWhereInput | Prisma.LignesFactureScalarWhereInput[];
    OR?: Prisma.LignesFactureScalarWhereInput[];
    NOT?: Prisma.LignesFactureScalarWhereInput | Prisma.LignesFactureScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"LignesFacture"> | string;
    FactureUUID?: Prisma.StringNullableFilter<"LignesFacture"> | string | null;
    CodeActivite?: Prisma.StringFilter<"LignesFacture"> | string;
    Description?: Prisma.StringFilter<"LignesFacture"> | string;
    Quantite?: Prisma.IntFilter<"LignesFacture"> | number;
    MontantHT?: Prisma.DecimalFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"LignesFacture"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureCreateManyOneFactureInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUpdateWithoutOneFactureInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUncheckedUpdateWithoutOneFactureInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureUncheckedUpdateManyWithoutOneFactureInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesFactureSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
    oneFacture?: boolean | Prisma.LignesFacture$oneFactureArgs<ExtArgs>;
}, ExtArgs["result"]["lignesFacture"]>;
export type LignesFactureSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
    oneFacture?: boolean | Prisma.LignesFacture$oneFactureArgs<ExtArgs>;
}, ExtArgs["result"]["lignesFacture"]>;
export type LignesFactureSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
    oneFacture?: boolean | Prisma.LignesFacture$oneFactureArgs<ExtArgs>;
}, ExtArgs["result"]["lignesFacture"]>;
export type LignesFactureSelectScalar = {
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
};
export type LignesFactureOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "FactureUUID" | "CodeActivite" | "Description" | "Quantite" | "MontantHT" | "TauxTVA", ExtArgs["result"]["lignesFacture"]>;
export type LignesFactureInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneFacture?: boolean | Prisma.LignesFacture$oneFactureArgs<ExtArgs>;
};
export type LignesFactureIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneFacture?: boolean | Prisma.LignesFacture$oneFactureArgs<ExtArgs>;
};
export type LignesFactureIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneFacture?: boolean | Prisma.LignesFacture$oneFactureArgs<ExtArgs>;
};
export type $LignesFacturePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "LignesFacture";
    objects: {
        oneFacture: Prisma.$FacturesPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        FactureUUID: string | null;
        CodeActivite: string;
        Description: string;
        Quantite: number;
        MontantHT: runtime.Decimal;
        TauxTVA: runtime.Decimal;
    }, ExtArgs["result"]["lignesFacture"]>;
    composites: {};
};
export type LignesFactureGetPayload<S extends boolean | null | undefined | LignesFactureDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload, S>;
export type LignesFactureCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<LignesFactureFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: LignesFactureCountAggregateInputType | true;
};
export interface LignesFactureDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['LignesFacture'];
        meta: {
            name: 'LignesFacture';
        };
    };
    findUnique<T extends LignesFactureFindUniqueArgs>(args: Prisma.SelectSubset<T, LignesFactureFindUniqueArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends LignesFactureFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, LignesFactureFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends LignesFactureFindFirstArgs>(args?: Prisma.SelectSubset<T, LignesFactureFindFirstArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends LignesFactureFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, LignesFactureFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends LignesFactureFindManyArgs>(args?: Prisma.SelectSubset<T, LignesFactureFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends LignesFactureCreateArgs>(args: Prisma.SelectSubset<T, LignesFactureCreateArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends LignesFactureCreateManyArgs>(args?: Prisma.SelectSubset<T, LignesFactureCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends LignesFactureCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, LignesFactureCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends LignesFactureDeleteArgs>(args: Prisma.SelectSubset<T, LignesFactureDeleteArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends LignesFactureUpdateArgs>(args: Prisma.SelectSubset<T, LignesFactureUpdateArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends LignesFactureDeleteManyArgs>(args?: Prisma.SelectSubset<T, LignesFactureDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends LignesFactureUpdateManyArgs>(args: Prisma.SelectSubset<T, LignesFactureUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends LignesFactureUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, LignesFactureUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends LignesFactureUpsertArgs>(args: Prisma.SelectSubset<T, LignesFactureUpsertArgs<ExtArgs>>): Prisma.Prisma__LignesFactureClient<runtime.Types.Result.GetResult<Prisma.$LignesFacturePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends LignesFactureCountArgs>(args?: Prisma.Subset<T, LignesFactureCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], LignesFactureCountAggregateOutputType> : number>;
    aggregate<T extends LignesFactureAggregateArgs>(args: Prisma.Subset<T, LignesFactureAggregateArgs>): Prisma.PrismaPromise<GetLignesFactureAggregateType<T>>;
    groupBy<T extends LignesFactureGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: LignesFactureGroupByArgs['orderBy'];
    } : {
        orderBy?: LignesFactureGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, LignesFactureGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLignesFactureGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: LignesFactureFieldRefs;
}
export interface Prisma__LignesFactureClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneFacture<T extends Prisma.LignesFacture$oneFactureArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.LignesFacture$oneFactureArgs<ExtArgs>>): Prisma.Prisma__FacturesClient<runtime.Types.Result.GetResult<Prisma.$FacturesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface LignesFactureFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"LignesFacture", 'String'>;
    readonly FactureUUID: Prisma.FieldRef<"LignesFacture", 'String'>;
    readonly CodeActivite: Prisma.FieldRef<"LignesFacture", 'String'>;
    readonly Description: Prisma.FieldRef<"LignesFacture", 'String'>;
    readonly Quantite: Prisma.FieldRef<"LignesFacture", 'Int'>;
    readonly MontantHT: Prisma.FieldRef<"LignesFacture", 'Decimal'>;
    readonly TauxTVA: Prisma.FieldRef<"LignesFacture", 'Decimal'>;
}
export type LignesFactureFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where: Prisma.LignesFactureWhereUniqueInput;
};
export type LignesFactureFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where: Prisma.LignesFactureWhereUniqueInput;
};
export type LignesFactureFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where?: Prisma.LignesFactureWhereInput;
    orderBy?: Prisma.LignesFactureOrderByWithRelationInput | Prisma.LignesFactureOrderByWithRelationInput[];
    cursor?: Prisma.LignesFactureWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LignesFactureScalarFieldEnum | Prisma.LignesFactureScalarFieldEnum[];
};
export type LignesFactureFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where?: Prisma.LignesFactureWhereInput;
    orderBy?: Prisma.LignesFactureOrderByWithRelationInput | Prisma.LignesFactureOrderByWithRelationInput[];
    cursor?: Prisma.LignesFactureWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LignesFactureScalarFieldEnum | Prisma.LignesFactureScalarFieldEnum[];
};
export type LignesFactureFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where?: Prisma.LignesFactureWhereInput;
    orderBy?: Prisma.LignesFactureOrderByWithRelationInput | Prisma.LignesFactureOrderByWithRelationInput[];
    cursor?: Prisma.LignesFactureWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LignesFactureScalarFieldEnum | Prisma.LignesFactureScalarFieldEnum[];
};
export type LignesFactureCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LignesFactureCreateInput, Prisma.LignesFactureUncheckedCreateInput>;
};
export type LignesFactureCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.LignesFactureCreateManyInput | Prisma.LignesFactureCreateManyInput[];
    skipDuplicates?: boolean;
};
export type LignesFactureCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    data: Prisma.LignesFactureCreateManyInput | Prisma.LignesFactureCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.LignesFactureIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type LignesFactureUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LignesFactureUpdateInput, Prisma.LignesFactureUncheckedUpdateInput>;
    where: Prisma.LignesFactureWhereUniqueInput;
};
export type LignesFactureUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.LignesFactureUpdateManyMutationInput, Prisma.LignesFactureUncheckedUpdateManyInput>;
    where?: Prisma.LignesFactureWhereInput;
    limit?: number;
};
export type LignesFactureUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LignesFactureUpdateManyMutationInput, Prisma.LignesFactureUncheckedUpdateManyInput>;
    where?: Prisma.LignesFactureWhereInput;
    limit?: number;
    include?: Prisma.LignesFactureIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type LignesFactureUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where: Prisma.LignesFactureWhereUniqueInput;
    create: Prisma.XOR<Prisma.LignesFactureCreateInput, Prisma.LignesFactureUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.LignesFactureUpdateInput, Prisma.LignesFactureUncheckedUpdateInput>;
};
export type LignesFactureDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
    where: Prisma.LignesFactureWhereUniqueInput;
};
export type LignesFactureDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesFactureWhereInput;
    limit?: number;
};
export type LignesFacture$oneFactureArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FacturesSelect<ExtArgs> | null;
    omit?: Prisma.FacturesOmit<ExtArgs> | null;
    include?: Prisma.FacturesInclude<ExtArgs> | null;
    where?: Prisma.FacturesWhereInput;
};
export type LignesFactureDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesFactureSelect<ExtArgs> | null;
    omit?: Prisma.LignesFactureOmit<ExtArgs> | null;
    include?: Prisma.LignesFactureInclude<ExtArgs> | null;
};
