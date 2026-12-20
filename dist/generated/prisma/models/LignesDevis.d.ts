import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type LignesDevisModel = runtime.Types.Result.DefaultSelection<Prisma.$LignesDevisPayload>;
export type AggregateLignesDevis = {
    _count: LignesDevisCountAggregateOutputType | null;
    _avg: LignesDevisAvgAggregateOutputType | null;
    _sum: LignesDevisSumAggregateOutputType | null;
    _min: LignesDevisMinAggregateOutputType | null;
    _max: LignesDevisMaxAggregateOutputType | null;
};
export type LignesDevisAvgAggregateOutputType = {
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesDevisSumAggregateOutputType = {
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesDevisMinAggregateOutputType = {
    PK_UUID: string | null;
    DevisUUID: string | null;
    CodeActivite: string | null;
    Description: string | null;
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesDevisMaxAggregateOutputType = {
    PK_UUID: string | null;
    DevisUUID: string | null;
    CodeActivite: string | null;
    Description: string | null;
    Quantite: number | null;
    MontantHT: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
};
export type LignesDevisCountAggregateOutputType = {
    PK_UUID: number;
    DevisUUID: number;
    CodeActivite: number;
    Description: number;
    Quantite: number;
    MontantHT: number;
    TauxTVA: number;
    _all: number;
};
export type LignesDevisAvgAggregateInputType = {
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesDevisSumAggregateInputType = {
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesDevisMinAggregateInputType = {
    PK_UUID?: true;
    DevisUUID?: true;
    CodeActivite?: true;
    Description?: true;
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesDevisMaxAggregateInputType = {
    PK_UUID?: true;
    DevisUUID?: true;
    CodeActivite?: true;
    Description?: true;
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
};
export type LignesDevisCountAggregateInputType = {
    PK_UUID?: true;
    DevisUUID?: true;
    CodeActivite?: true;
    Description?: true;
    Quantite?: true;
    MontantHT?: true;
    TauxTVA?: true;
    _all?: true;
};
export type LignesDevisAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesDevisWhereInput;
    orderBy?: Prisma.LignesDevisOrderByWithRelationInput | Prisma.LignesDevisOrderByWithRelationInput[];
    cursor?: Prisma.LignesDevisWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | LignesDevisCountAggregateInputType;
    _avg?: LignesDevisAvgAggregateInputType;
    _sum?: LignesDevisSumAggregateInputType;
    _min?: LignesDevisMinAggregateInputType;
    _max?: LignesDevisMaxAggregateInputType;
};
export type GetLignesDevisAggregateType<T extends LignesDevisAggregateArgs> = {
    [P in keyof T & keyof AggregateLignesDevis]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateLignesDevis[P]> : Prisma.GetScalarType<T[P], AggregateLignesDevis[P]>;
};
export type LignesDevisGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesDevisWhereInput;
    orderBy?: Prisma.LignesDevisOrderByWithAggregationInput | Prisma.LignesDevisOrderByWithAggregationInput[];
    by: Prisma.LignesDevisScalarFieldEnum[] | Prisma.LignesDevisScalarFieldEnum;
    having?: Prisma.LignesDevisScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: LignesDevisCountAggregateInputType | true;
    _avg?: LignesDevisAvgAggregateInputType;
    _sum?: LignesDevisSumAggregateInputType;
    _min?: LignesDevisMinAggregateInputType;
    _max?: LignesDevisMaxAggregateInputType;
};
export type LignesDevisGroupByOutputType = {
    PK_UUID: string;
    DevisUUID: string | null;
    CodeActivite: string;
    Description: string;
    Quantite: number;
    MontantHT: runtime.Decimal;
    TauxTVA: runtime.Decimal;
    _count: LignesDevisCountAggregateOutputType | null;
    _avg: LignesDevisAvgAggregateOutputType | null;
    _sum: LignesDevisSumAggregateOutputType | null;
    _min: LignesDevisMinAggregateOutputType | null;
    _max: LignesDevisMaxAggregateOutputType | null;
};
export type GetLignesDevisGroupByPayload<T extends LignesDevisGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<LignesDevisGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof LignesDevisGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], LignesDevisGroupByOutputType[P]> : Prisma.GetScalarType<T[P], LignesDevisGroupByOutputType[P]>;
}>>;
export type LignesDevisWhereInput = {
    AND?: Prisma.LignesDevisWhereInput | Prisma.LignesDevisWhereInput[];
    OR?: Prisma.LignesDevisWhereInput[];
    NOT?: Prisma.LignesDevisWhereInput | Prisma.LignesDevisWhereInput[];
    PK_UUID?: Prisma.StringFilter<"LignesDevis"> | string;
    DevisUUID?: Prisma.StringNullableFilter<"LignesDevis"> | string | null;
    CodeActivite?: Prisma.StringFilter<"LignesDevis"> | string;
    Description?: Prisma.StringFilter<"LignesDevis"> | string;
    Quantite?: Prisma.IntFilter<"LignesDevis"> | number;
    MontantHT?: Prisma.DecimalFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneDevis?: Prisma.XOR<Prisma.DevisNullableScalarRelationFilter, Prisma.DevisWhereInput> | null;
};
export type LignesDevisOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    DevisUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    oneDevis?: Prisma.DevisOrderByWithRelationInput;
};
export type LignesDevisWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.LignesDevisWhereInput | Prisma.LignesDevisWhereInput[];
    OR?: Prisma.LignesDevisWhereInput[];
    NOT?: Prisma.LignesDevisWhereInput | Prisma.LignesDevisWhereInput[];
    DevisUUID?: Prisma.StringNullableFilter<"LignesDevis"> | string | null;
    CodeActivite?: Prisma.StringFilter<"LignesDevis"> | string;
    Description?: Prisma.StringFilter<"LignesDevis"> | string;
    Quantite?: Prisma.IntFilter<"LignesDevis"> | number;
    MontantHT?: Prisma.DecimalFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneDevis?: Prisma.XOR<Prisma.DevisNullableScalarRelationFilter, Prisma.DevisWhereInput> | null;
}, "PK_UUID">;
export type LignesDevisOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    DevisUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    _count?: Prisma.LignesDevisCountOrderByAggregateInput;
    _avg?: Prisma.LignesDevisAvgOrderByAggregateInput;
    _max?: Prisma.LignesDevisMaxOrderByAggregateInput;
    _min?: Prisma.LignesDevisMinOrderByAggregateInput;
    _sum?: Prisma.LignesDevisSumOrderByAggregateInput;
};
export type LignesDevisScalarWhereWithAggregatesInput = {
    AND?: Prisma.LignesDevisScalarWhereWithAggregatesInput | Prisma.LignesDevisScalarWhereWithAggregatesInput[];
    OR?: Prisma.LignesDevisScalarWhereWithAggregatesInput[];
    NOT?: Prisma.LignesDevisScalarWhereWithAggregatesInput | Prisma.LignesDevisScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"LignesDevis"> | string;
    DevisUUID?: Prisma.StringNullableWithAggregatesFilter<"LignesDevis"> | string | null;
    CodeActivite?: Prisma.StringWithAggregatesFilter<"LignesDevis"> | string;
    Description?: Prisma.StringWithAggregatesFilter<"LignesDevis"> | string;
    Quantite?: Prisma.IntWithAggregatesFilter<"LignesDevis"> | number;
    MontantHT?: Prisma.DecimalWithAggregatesFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalWithAggregatesFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisCreateInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneDevis?: Prisma.DevisCreateNestedOneWithoutAllLignesDevisInput;
};
export type LignesDevisUncheckedCreateInput = {
    PK_UUID: string;
    DevisUUID?: string | null;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneDevis?: Prisma.DevisUpdateOneWithoutAllLignesDevisNestedInput;
};
export type LignesDevisUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DevisUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisCreateManyInput = {
    PK_UUID: string;
    DevisUUID?: string | null;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DevisUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisListRelationFilter = {
    every?: Prisma.LignesDevisWhereInput;
    some?: Prisma.LignesDevisWhereInput;
    none?: Prisma.LignesDevisWhereInput;
};
export type LignesDevisOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type LignesDevisCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    DevisUUID?: Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesDevisAvgOrderByAggregateInput = {
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesDevisMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    DevisUUID?: Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesDevisMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    DevisUUID?: Prisma.SortOrder;
    CodeActivite?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesDevisSumOrderByAggregateInput = {
    Quantite?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
};
export type LignesDevisCreateNestedManyWithoutOneDevisInput = {
    create?: Prisma.XOR<Prisma.LignesDevisCreateWithoutOneDevisInput, Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput> | Prisma.LignesDevisCreateWithoutOneDevisInput[] | Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput[];
    connectOrCreate?: Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput | Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput[];
    createMany?: Prisma.LignesDevisCreateManyOneDevisInputEnvelope;
    connect?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
};
export type LignesDevisUncheckedCreateNestedManyWithoutOneDevisInput = {
    create?: Prisma.XOR<Prisma.LignesDevisCreateWithoutOneDevisInput, Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput> | Prisma.LignesDevisCreateWithoutOneDevisInput[] | Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput[];
    connectOrCreate?: Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput | Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput[];
    createMany?: Prisma.LignesDevisCreateManyOneDevisInputEnvelope;
    connect?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
};
export type LignesDevisUpdateManyWithoutOneDevisNestedInput = {
    create?: Prisma.XOR<Prisma.LignesDevisCreateWithoutOneDevisInput, Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput> | Prisma.LignesDevisCreateWithoutOneDevisInput[] | Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput[];
    connectOrCreate?: Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput | Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput[];
    upsert?: Prisma.LignesDevisUpsertWithWhereUniqueWithoutOneDevisInput | Prisma.LignesDevisUpsertWithWhereUniqueWithoutOneDevisInput[];
    createMany?: Prisma.LignesDevisCreateManyOneDevisInputEnvelope;
    set?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    disconnect?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    delete?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    connect?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    update?: Prisma.LignesDevisUpdateWithWhereUniqueWithoutOneDevisInput | Prisma.LignesDevisUpdateWithWhereUniqueWithoutOneDevisInput[];
    updateMany?: Prisma.LignesDevisUpdateManyWithWhereWithoutOneDevisInput | Prisma.LignesDevisUpdateManyWithWhereWithoutOneDevisInput[];
    deleteMany?: Prisma.LignesDevisScalarWhereInput | Prisma.LignesDevisScalarWhereInput[];
};
export type LignesDevisUncheckedUpdateManyWithoutOneDevisNestedInput = {
    create?: Prisma.XOR<Prisma.LignesDevisCreateWithoutOneDevisInput, Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput> | Prisma.LignesDevisCreateWithoutOneDevisInput[] | Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput[];
    connectOrCreate?: Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput | Prisma.LignesDevisCreateOrConnectWithoutOneDevisInput[];
    upsert?: Prisma.LignesDevisUpsertWithWhereUniqueWithoutOneDevisInput | Prisma.LignesDevisUpsertWithWhereUniqueWithoutOneDevisInput[];
    createMany?: Prisma.LignesDevisCreateManyOneDevisInputEnvelope;
    set?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    disconnect?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    delete?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    connect?: Prisma.LignesDevisWhereUniqueInput | Prisma.LignesDevisWhereUniqueInput[];
    update?: Prisma.LignesDevisUpdateWithWhereUniqueWithoutOneDevisInput | Prisma.LignesDevisUpdateWithWhereUniqueWithoutOneDevisInput[];
    updateMany?: Prisma.LignesDevisUpdateManyWithWhereWithoutOneDevisInput | Prisma.LignesDevisUpdateManyWithWhereWithoutOneDevisInput[];
    deleteMany?: Prisma.LignesDevisScalarWhereInput | Prisma.LignesDevisScalarWhereInput[];
};
export type LignesDevisCreateWithoutOneDevisInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUncheckedCreateWithoutOneDevisInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisCreateOrConnectWithoutOneDevisInput = {
    where: Prisma.LignesDevisWhereUniqueInput;
    create: Prisma.XOR<Prisma.LignesDevisCreateWithoutOneDevisInput, Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput>;
};
export type LignesDevisCreateManyOneDevisInputEnvelope = {
    data: Prisma.LignesDevisCreateManyOneDevisInput | Prisma.LignesDevisCreateManyOneDevisInput[];
    skipDuplicates?: boolean;
};
export type LignesDevisUpsertWithWhereUniqueWithoutOneDevisInput = {
    where: Prisma.LignesDevisWhereUniqueInput;
    update: Prisma.XOR<Prisma.LignesDevisUpdateWithoutOneDevisInput, Prisma.LignesDevisUncheckedUpdateWithoutOneDevisInput>;
    create: Prisma.XOR<Prisma.LignesDevisCreateWithoutOneDevisInput, Prisma.LignesDevisUncheckedCreateWithoutOneDevisInput>;
};
export type LignesDevisUpdateWithWhereUniqueWithoutOneDevisInput = {
    where: Prisma.LignesDevisWhereUniqueInput;
    data: Prisma.XOR<Prisma.LignesDevisUpdateWithoutOneDevisInput, Prisma.LignesDevisUncheckedUpdateWithoutOneDevisInput>;
};
export type LignesDevisUpdateManyWithWhereWithoutOneDevisInput = {
    where: Prisma.LignesDevisScalarWhereInput;
    data: Prisma.XOR<Prisma.LignesDevisUpdateManyMutationInput, Prisma.LignesDevisUncheckedUpdateManyWithoutOneDevisInput>;
};
export type LignesDevisScalarWhereInput = {
    AND?: Prisma.LignesDevisScalarWhereInput | Prisma.LignesDevisScalarWhereInput[];
    OR?: Prisma.LignesDevisScalarWhereInput[];
    NOT?: Prisma.LignesDevisScalarWhereInput | Prisma.LignesDevisScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"LignesDevis"> | string;
    DevisUUID?: Prisma.StringNullableFilter<"LignesDevis"> | string | null;
    CodeActivite?: Prisma.StringFilter<"LignesDevis"> | string;
    Description?: Prisma.StringFilter<"LignesDevis"> | string;
    Quantite?: Prisma.IntFilter<"LignesDevis"> | number;
    MontantHT?: Prisma.DecimalFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"LignesDevis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisCreateManyOneDevisInput = {
    PK_UUID: string;
    CodeActivite?: string;
    Description?: string;
    Quantite?: number;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUpdateWithoutOneDevisInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUncheckedUpdateWithoutOneDevisInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisUncheckedUpdateManyWithoutOneDevisInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CodeActivite?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Quantite?: Prisma.IntFieldUpdateOperationsInput | number;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type LignesDevisSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    DevisUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
    oneDevis?: boolean | Prisma.LignesDevis$oneDevisArgs<ExtArgs>;
}, ExtArgs["result"]["lignesDevis"]>;
export type LignesDevisSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    DevisUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
    oneDevis?: boolean | Prisma.LignesDevis$oneDevisArgs<ExtArgs>;
}, ExtArgs["result"]["lignesDevis"]>;
export type LignesDevisSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    DevisUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
    oneDevis?: boolean | Prisma.LignesDevis$oneDevisArgs<ExtArgs>;
}, ExtArgs["result"]["lignesDevis"]>;
export type LignesDevisSelectScalar = {
    PK_UUID?: boolean;
    DevisUUID?: boolean;
    CodeActivite?: boolean;
    Description?: boolean;
    Quantite?: boolean;
    MontantHT?: boolean;
    TauxTVA?: boolean;
};
export type LignesDevisOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "DevisUUID" | "CodeActivite" | "Description" | "Quantite" | "MontantHT" | "TauxTVA", ExtArgs["result"]["lignesDevis"]>;
export type LignesDevisInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneDevis?: boolean | Prisma.LignesDevis$oneDevisArgs<ExtArgs>;
};
export type LignesDevisIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneDevis?: boolean | Prisma.LignesDevis$oneDevisArgs<ExtArgs>;
};
export type LignesDevisIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneDevis?: boolean | Prisma.LignesDevis$oneDevisArgs<ExtArgs>;
};
export type $LignesDevisPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "LignesDevis";
    objects: {
        oneDevis: Prisma.$DevisPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        DevisUUID: string | null;
        CodeActivite: string;
        Description: string;
        Quantite: number;
        MontantHT: runtime.Decimal;
        TauxTVA: runtime.Decimal;
    }, ExtArgs["result"]["lignesDevis"]>;
    composites: {};
};
export type LignesDevisGetPayload<S extends boolean | null | undefined | LignesDevisDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload, S>;
export type LignesDevisCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<LignesDevisFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: LignesDevisCountAggregateInputType | true;
};
export interface LignesDevisDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['LignesDevis'];
        meta: {
            name: 'LignesDevis';
        };
    };
    findUnique<T extends LignesDevisFindUniqueArgs>(args: Prisma.SelectSubset<T, LignesDevisFindUniqueArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends LignesDevisFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, LignesDevisFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends LignesDevisFindFirstArgs>(args?: Prisma.SelectSubset<T, LignesDevisFindFirstArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends LignesDevisFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, LignesDevisFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends LignesDevisFindManyArgs>(args?: Prisma.SelectSubset<T, LignesDevisFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends LignesDevisCreateArgs>(args: Prisma.SelectSubset<T, LignesDevisCreateArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends LignesDevisCreateManyArgs>(args?: Prisma.SelectSubset<T, LignesDevisCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends LignesDevisCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, LignesDevisCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends LignesDevisDeleteArgs>(args: Prisma.SelectSubset<T, LignesDevisDeleteArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends LignesDevisUpdateArgs>(args: Prisma.SelectSubset<T, LignesDevisUpdateArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends LignesDevisDeleteManyArgs>(args?: Prisma.SelectSubset<T, LignesDevisDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends LignesDevisUpdateManyArgs>(args: Prisma.SelectSubset<T, LignesDevisUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends LignesDevisUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, LignesDevisUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends LignesDevisUpsertArgs>(args: Prisma.SelectSubset<T, LignesDevisUpsertArgs<ExtArgs>>): Prisma.Prisma__LignesDevisClient<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends LignesDevisCountArgs>(args?: Prisma.Subset<T, LignesDevisCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], LignesDevisCountAggregateOutputType> : number>;
    aggregate<T extends LignesDevisAggregateArgs>(args: Prisma.Subset<T, LignesDevisAggregateArgs>): Prisma.PrismaPromise<GetLignesDevisAggregateType<T>>;
    groupBy<T extends LignesDevisGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: LignesDevisGroupByArgs['orderBy'];
    } : {
        orderBy?: LignesDevisGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, LignesDevisGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLignesDevisGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: LignesDevisFieldRefs;
}
export interface Prisma__LignesDevisClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneDevis<T extends Prisma.LignesDevis$oneDevisArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.LignesDevis$oneDevisArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface LignesDevisFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"LignesDevis", 'String'>;
    readonly DevisUUID: Prisma.FieldRef<"LignesDevis", 'String'>;
    readonly CodeActivite: Prisma.FieldRef<"LignesDevis", 'String'>;
    readonly Description: Prisma.FieldRef<"LignesDevis", 'String'>;
    readonly Quantite: Prisma.FieldRef<"LignesDevis", 'Int'>;
    readonly MontantHT: Prisma.FieldRef<"LignesDevis", 'Decimal'>;
    readonly TauxTVA: Prisma.FieldRef<"LignesDevis", 'Decimal'>;
}
export type LignesDevisFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where: Prisma.LignesDevisWhereUniqueInput;
};
export type LignesDevisFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where: Prisma.LignesDevisWhereUniqueInput;
};
export type LignesDevisFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where?: Prisma.LignesDevisWhereInput;
    orderBy?: Prisma.LignesDevisOrderByWithRelationInput | Prisma.LignesDevisOrderByWithRelationInput[];
    cursor?: Prisma.LignesDevisWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LignesDevisScalarFieldEnum | Prisma.LignesDevisScalarFieldEnum[];
};
export type LignesDevisFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where?: Prisma.LignesDevisWhereInput;
    orderBy?: Prisma.LignesDevisOrderByWithRelationInput | Prisma.LignesDevisOrderByWithRelationInput[];
    cursor?: Prisma.LignesDevisWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LignesDevisScalarFieldEnum | Prisma.LignesDevisScalarFieldEnum[];
};
export type LignesDevisFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where?: Prisma.LignesDevisWhereInput;
    orderBy?: Prisma.LignesDevisOrderByWithRelationInput | Prisma.LignesDevisOrderByWithRelationInput[];
    cursor?: Prisma.LignesDevisWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LignesDevisScalarFieldEnum | Prisma.LignesDevisScalarFieldEnum[];
};
export type LignesDevisCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LignesDevisCreateInput, Prisma.LignesDevisUncheckedCreateInput>;
};
export type LignesDevisCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.LignesDevisCreateManyInput | Prisma.LignesDevisCreateManyInput[];
    skipDuplicates?: boolean;
};
export type LignesDevisCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    data: Prisma.LignesDevisCreateManyInput | Prisma.LignesDevisCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.LignesDevisIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type LignesDevisUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LignesDevisUpdateInput, Prisma.LignesDevisUncheckedUpdateInput>;
    where: Prisma.LignesDevisWhereUniqueInput;
};
export type LignesDevisUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.LignesDevisUpdateManyMutationInput, Prisma.LignesDevisUncheckedUpdateManyInput>;
    where?: Prisma.LignesDevisWhereInput;
    limit?: number;
};
export type LignesDevisUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LignesDevisUpdateManyMutationInput, Prisma.LignesDevisUncheckedUpdateManyInput>;
    where?: Prisma.LignesDevisWhereInput;
    limit?: number;
    include?: Prisma.LignesDevisIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type LignesDevisUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where: Prisma.LignesDevisWhereUniqueInput;
    create: Prisma.XOR<Prisma.LignesDevisCreateInput, Prisma.LignesDevisUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.LignesDevisUpdateInput, Prisma.LignesDevisUncheckedUpdateInput>;
};
export type LignesDevisDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
    where: Prisma.LignesDevisWhereUniqueInput;
};
export type LignesDevisDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesDevisWhereInput;
    limit?: number;
};
export type LignesDevis$oneDevisArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where?: Prisma.DevisWhereInput;
};
export type LignesDevisDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LignesDevisSelect<ExtArgs> | null;
    omit?: Prisma.LignesDevisOmit<ExtArgs> | null;
    include?: Prisma.LignesDevisInclude<ExtArgs> | null;
};
