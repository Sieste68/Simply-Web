import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type DevisModel = runtime.Types.Result.DefaultSelection<Prisma.$DevisPayload>;
export type AggregateDevis = {
    _count: DevisCountAggregateOutputType | null;
    _avg: DevisAvgAggregateOutputType | null;
    _sum: DevisSumAggregateOutputType | null;
    _min: DevisMinAggregateOutputType | null;
    _max: DevisMaxAggregateOutputType | null;
};
export type DevisAvgAggregateOutputType = {
    Statut: number | null;
    TotalHT: runtime.Decimal | null;
    TotalTVA: runtime.Decimal | null;
    Remise: runtime.Decimal | null;
    RemiseCalculee: runtime.Decimal | null;
};
export type DevisSumAggregateOutputType = {
    Statut: number | null;
    TotalHT: runtime.Decimal | null;
    TotalTVA: runtime.Decimal | null;
    Remise: runtime.Decimal | null;
    RemiseCalculee: runtime.Decimal | null;
};
export type DevisMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    DateEmission: Date | null;
    Statut: number | null;
    Remarque: string | null;
    TotalHT: runtime.Decimal | null;
    TotalTVA: runtime.Decimal | null;
    IDDevis: string | null;
    ValidTo: Date | null;
    Remise: runtime.Decimal | null;
    RemiseCalculee: runtime.Decimal | null;
};
export type DevisMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    DateEmission: Date | null;
    Statut: number | null;
    Remarque: string | null;
    TotalHT: runtime.Decimal | null;
    TotalTVA: runtime.Decimal | null;
    IDDevis: string | null;
    ValidTo: Date | null;
    Remise: runtime.Decimal | null;
    RemiseCalculee: runtime.Decimal | null;
};
export type DevisCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    DateEmission: number;
    Statut: number;
    Remarque: number;
    TotalHT: number;
    TotalTVA: number;
    IDDevis: number;
    ValidTo: number;
    Remise: number;
    RemiseCalculee: number;
    _all: number;
};
export type DevisAvgAggregateInputType = {
    Statut?: true;
    TotalHT?: true;
    TotalTVA?: true;
    Remise?: true;
    RemiseCalculee?: true;
};
export type DevisSumAggregateInputType = {
    Statut?: true;
    TotalHT?: true;
    TotalTVA?: true;
    Remise?: true;
    RemiseCalculee?: true;
};
export type DevisMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    DateEmission?: true;
    Statut?: true;
    Remarque?: true;
    TotalHT?: true;
    TotalTVA?: true;
    IDDevis?: true;
    ValidTo?: true;
    Remise?: true;
    RemiseCalculee?: true;
};
export type DevisMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    DateEmission?: true;
    Statut?: true;
    Remarque?: true;
    TotalHT?: true;
    TotalTVA?: true;
    IDDevis?: true;
    ValidTo?: true;
    Remise?: true;
    RemiseCalculee?: true;
};
export type DevisCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    DateEmission?: true;
    Statut?: true;
    Remarque?: true;
    TotalHT?: true;
    TotalTVA?: true;
    IDDevis?: true;
    ValidTo?: true;
    Remise?: true;
    RemiseCalculee?: true;
    _all?: true;
};
export type DevisAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DevisWhereInput;
    orderBy?: Prisma.DevisOrderByWithRelationInput | Prisma.DevisOrderByWithRelationInput[];
    cursor?: Prisma.DevisWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | DevisCountAggregateInputType;
    _avg?: DevisAvgAggregateInputType;
    _sum?: DevisSumAggregateInputType;
    _min?: DevisMinAggregateInputType;
    _max?: DevisMaxAggregateInputType;
};
export type GetDevisAggregateType<T extends DevisAggregateArgs> = {
    [P in keyof T & keyof AggregateDevis]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateDevis[P]> : Prisma.GetScalarType<T[P], AggregateDevis[P]>;
};
export type DevisGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DevisWhereInput;
    orderBy?: Prisma.DevisOrderByWithAggregationInput | Prisma.DevisOrderByWithAggregationInput[];
    by: Prisma.DevisScalarFieldEnum[] | Prisma.DevisScalarFieldEnum;
    having?: Prisma.DevisScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: DevisCountAggregateInputType | true;
    _avg?: DevisAvgAggregateInputType;
    _sum?: DevisSumAggregateInputType;
    _min?: DevisMinAggregateInputType;
    _max?: DevisMaxAggregateInputType;
};
export type DevisGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    DateEmission: Date | null;
    Statut: number;
    Remarque: string | null;
    TotalHT: runtime.Decimal;
    TotalTVA: runtime.Decimal;
    IDDevis: string;
    ValidTo: Date | null;
    Remise: runtime.Decimal;
    RemiseCalculee: runtime.Decimal;
    _count: DevisCountAggregateOutputType | null;
    _avg: DevisAvgAggregateOutputType | null;
    _sum: DevisSumAggregateOutputType | null;
    _min: DevisMinAggregateOutputType | null;
    _max: DevisMaxAggregateOutputType | null;
};
export type GetDevisGroupByPayload<T extends DevisGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<DevisGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof DevisGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], DevisGroupByOutputType[P]> : Prisma.GetScalarType<T[P], DevisGroupByOutputType[P]>;
}>>;
export type DevisWhereInput = {
    AND?: Prisma.DevisWhereInput | Prisma.DevisWhereInput[];
    OR?: Prisma.DevisWhereInput[];
    NOT?: Prisma.DevisWhereInput | Prisma.DevisWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Devis"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Devis"> | string | null;
    DateEmission?: Prisma.DateTimeNullableFilter<"Devis"> | Date | string | null;
    Statut?: Prisma.IntFilter<"Devis"> | number;
    Remarque?: Prisma.StringNullableFilter<"Devis"> | string | null;
    TotalHT?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFilter<"Devis"> | string;
    ValidTo?: Prisma.DateTimeNullableFilter<"Devis"> | Date | string | null;
    Remise?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneRegroupement?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    allLignesDevis?: Prisma.LignesDevisListRelationFilter;
};
export type DevisOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateEmission?: Prisma.SortOrderInput | Prisma.SortOrder;
    Statut?: Prisma.SortOrder;
    Remarque?: Prisma.SortOrderInput | Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    IDDevis?: Prisma.SortOrder;
    ValidTo?: Prisma.SortOrderInput | Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
    oneRegroupement?: Prisma.MembresOrderByWithRelationInput;
    allLignesDevis?: Prisma.LignesDevisOrderByRelationAggregateInput;
};
export type DevisWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.DevisWhereInput | Prisma.DevisWhereInput[];
    OR?: Prisma.DevisWhereInput[];
    NOT?: Prisma.DevisWhereInput | Prisma.DevisWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Devis"> | string | null;
    DateEmission?: Prisma.DateTimeNullableFilter<"Devis"> | Date | string | null;
    Statut?: Prisma.IntFilter<"Devis"> | number;
    Remarque?: Prisma.StringNullableFilter<"Devis"> | string | null;
    TotalHT?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFilter<"Devis"> | string;
    ValidTo?: Prisma.DateTimeNullableFilter<"Devis"> | Date | string | null;
    Remise?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneRegroupement?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    allLignesDevis?: Prisma.LignesDevisListRelationFilter;
}, "PK_UUID">;
export type DevisOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateEmission?: Prisma.SortOrderInput | Prisma.SortOrder;
    Statut?: Prisma.SortOrder;
    Remarque?: Prisma.SortOrderInput | Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    IDDevis?: Prisma.SortOrder;
    ValidTo?: Prisma.SortOrderInput | Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
    _count?: Prisma.DevisCountOrderByAggregateInput;
    _avg?: Prisma.DevisAvgOrderByAggregateInput;
    _max?: Prisma.DevisMaxOrderByAggregateInput;
    _min?: Prisma.DevisMinOrderByAggregateInput;
    _sum?: Prisma.DevisSumOrderByAggregateInput;
};
export type DevisScalarWhereWithAggregatesInput = {
    AND?: Prisma.DevisScalarWhereWithAggregatesInput | Prisma.DevisScalarWhereWithAggregatesInput[];
    OR?: Prisma.DevisScalarWhereWithAggregatesInput[];
    NOT?: Prisma.DevisScalarWhereWithAggregatesInput | Prisma.DevisScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Devis"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Devis"> | string | null;
    DateEmission?: Prisma.DateTimeNullableWithAggregatesFilter<"Devis"> | Date | string | null;
    Statut?: Prisma.IntWithAggregatesFilter<"Devis"> | number;
    Remarque?: Prisma.StringNullableWithAggregatesFilter<"Devis"> | string | null;
    TotalHT?: Prisma.DecimalWithAggregatesFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalWithAggregatesFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringWithAggregatesFilter<"Devis"> | string;
    ValidTo?: Prisma.DateTimeNullableWithAggregatesFilter<"Devis"> | Date | string | null;
    Remise?: Prisma.DecimalWithAggregatesFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalWithAggregatesFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisCreateInput = {
    PK_UUID: string;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneRegroupement?: Prisma.MembresCreateNestedOneWithoutAllDevisInput;
    allLignesDevis?: Prisma.LignesDevisCreateNestedManyWithoutOneDevisInput;
};
export type DevisUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    allLignesDevis?: Prisma.LignesDevisUncheckedCreateNestedManyWithoutOneDevisInput;
};
export type DevisUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneRegroupement?: Prisma.MembresUpdateOneWithoutAllDevisNestedInput;
    allLignesDevis?: Prisma.LignesDevisUpdateManyWithoutOneDevisNestedInput;
};
export type DevisUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    allLignesDevis?: Prisma.LignesDevisUncheckedUpdateManyWithoutOneDevisNestedInput;
};
export type DevisCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisListRelationFilter = {
    every?: Prisma.DevisWhereInput;
    some?: Prisma.DevisWhereInput;
    none?: Prisma.DevisWhereInput;
};
export type DevisOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type DevisCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
    Statut?: Prisma.SortOrder;
    Remarque?: Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    IDDevis?: Prisma.SortOrder;
    ValidTo?: Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
};
export type DevisAvgOrderByAggregateInput = {
    Statut?: Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
};
export type DevisMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
    Statut?: Prisma.SortOrder;
    Remarque?: Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    IDDevis?: Prisma.SortOrder;
    ValidTo?: Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
};
export type DevisMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
    Statut?: Prisma.SortOrder;
    Remarque?: Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    IDDevis?: Prisma.SortOrder;
    ValidTo?: Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
};
export type DevisSumOrderByAggregateInput = {
    Statut?: Prisma.SortOrder;
    TotalHT?: Prisma.SortOrder;
    TotalTVA?: Prisma.SortOrder;
    Remise?: Prisma.SortOrder;
    RemiseCalculee?: Prisma.SortOrder;
};
export type DevisNullableScalarRelationFilter = {
    is?: Prisma.DevisWhereInput | null;
    isNot?: Prisma.DevisWhereInput | null;
};
export type DevisCreateNestedManyWithoutOneRegroupementInput = {
    create?: Prisma.XOR<Prisma.DevisCreateWithoutOneRegroupementInput, Prisma.DevisUncheckedCreateWithoutOneRegroupementInput> | Prisma.DevisCreateWithoutOneRegroupementInput[] | Prisma.DevisUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.DevisCreateOrConnectWithoutOneRegroupementInput | Prisma.DevisCreateOrConnectWithoutOneRegroupementInput[];
    createMany?: Prisma.DevisCreateManyOneRegroupementInputEnvelope;
    connect?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
};
export type DevisUncheckedCreateNestedManyWithoutOneRegroupementInput = {
    create?: Prisma.XOR<Prisma.DevisCreateWithoutOneRegroupementInput, Prisma.DevisUncheckedCreateWithoutOneRegroupementInput> | Prisma.DevisCreateWithoutOneRegroupementInput[] | Prisma.DevisUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.DevisCreateOrConnectWithoutOneRegroupementInput | Prisma.DevisCreateOrConnectWithoutOneRegroupementInput[];
    createMany?: Prisma.DevisCreateManyOneRegroupementInputEnvelope;
    connect?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
};
export type DevisUpdateManyWithoutOneRegroupementNestedInput = {
    create?: Prisma.XOR<Prisma.DevisCreateWithoutOneRegroupementInput, Prisma.DevisUncheckedCreateWithoutOneRegroupementInput> | Prisma.DevisCreateWithoutOneRegroupementInput[] | Prisma.DevisUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.DevisCreateOrConnectWithoutOneRegroupementInput | Prisma.DevisCreateOrConnectWithoutOneRegroupementInput[];
    upsert?: Prisma.DevisUpsertWithWhereUniqueWithoutOneRegroupementInput | Prisma.DevisUpsertWithWhereUniqueWithoutOneRegroupementInput[];
    createMany?: Prisma.DevisCreateManyOneRegroupementInputEnvelope;
    set?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    disconnect?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    delete?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    connect?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    update?: Prisma.DevisUpdateWithWhereUniqueWithoutOneRegroupementInput | Prisma.DevisUpdateWithWhereUniqueWithoutOneRegroupementInput[];
    updateMany?: Prisma.DevisUpdateManyWithWhereWithoutOneRegroupementInput | Prisma.DevisUpdateManyWithWhereWithoutOneRegroupementInput[];
    deleteMany?: Prisma.DevisScalarWhereInput | Prisma.DevisScalarWhereInput[];
};
export type DevisUncheckedUpdateManyWithoutOneRegroupementNestedInput = {
    create?: Prisma.XOR<Prisma.DevisCreateWithoutOneRegroupementInput, Prisma.DevisUncheckedCreateWithoutOneRegroupementInput> | Prisma.DevisCreateWithoutOneRegroupementInput[] | Prisma.DevisUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.DevisCreateOrConnectWithoutOneRegroupementInput | Prisma.DevisCreateOrConnectWithoutOneRegroupementInput[];
    upsert?: Prisma.DevisUpsertWithWhereUniqueWithoutOneRegroupementInput | Prisma.DevisUpsertWithWhereUniqueWithoutOneRegroupementInput[];
    createMany?: Prisma.DevisCreateManyOneRegroupementInputEnvelope;
    set?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    disconnect?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    delete?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    connect?: Prisma.DevisWhereUniqueInput | Prisma.DevisWhereUniqueInput[];
    update?: Prisma.DevisUpdateWithWhereUniqueWithoutOneRegroupementInput | Prisma.DevisUpdateWithWhereUniqueWithoutOneRegroupementInput[];
    updateMany?: Prisma.DevisUpdateManyWithWhereWithoutOneRegroupementInput | Prisma.DevisUpdateManyWithWhereWithoutOneRegroupementInput[];
    deleteMany?: Prisma.DevisScalarWhereInput | Prisma.DevisScalarWhereInput[];
};
export type DevisCreateNestedOneWithoutAllLignesDevisInput = {
    create?: Prisma.XOR<Prisma.DevisCreateWithoutAllLignesDevisInput, Prisma.DevisUncheckedCreateWithoutAllLignesDevisInput>;
    connectOrCreate?: Prisma.DevisCreateOrConnectWithoutAllLignesDevisInput;
    connect?: Prisma.DevisWhereUniqueInput;
};
export type DevisUpdateOneWithoutAllLignesDevisNestedInput = {
    create?: Prisma.XOR<Prisma.DevisCreateWithoutAllLignesDevisInput, Prisma.DevisUncheckedCreateWithoutAllLignesDevisInput>;
    connectOrCreate?: Prisma.DevisCreateOrConnectWithoutAllLignesDevisInput;
    upsert?: Prisma.DevisUpsertWithoutAllLignesDevisInput;
    disconnect?: Prisma.DevisWhereInput | boolean;
    delete?: Prisma.DevisWhereInput | boolean;
    connect?: Prisma.DevisWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.DevisUpdateToOneWithWhereWithoutAllLignesDevisInput, Prisma.DevisUpdateWithoutAllLignesDevisInput>, Prisma.DevisUncheckedUpdateWithoutAllLignesDevisInput>;
};
export type DevisCreateWithoutOneRegroupementInput = {
    PK_UUID: string;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    allLignesDevis?: Prisma.LignesDevisCreateNestedManyWithoutOneDevisInput;
};
export type DevisUncheckedCreateWithoutOneRegroupementInput = {
    PK_UUID: string;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    allLignesDevis?: Prisma.LignesDevisUncheckedCreateNestedManyWithoutOneDevisInput;
};
export type DevisCreateOrConnectWithoutOneRegroupementInput = {
    where: Prisma.DevisWhereUniqueInput;
    create: Prisma.XOR<Prisma.DevisCreateWithoutOneRegroupementInput, Prisma.DevisUncheckedCreateWithoutOneRegroupementInput>;
};
export type DevisCreateManyOneRegroupementInputEnvelope = {
    data: Prisma.DevisCreateManyOneRegroupementInput | Prisma.DevisCreateManyOneRegroupementInput[];
    skipDuplicates?: boolean;
};
export type DevisUpsertWithWhereUniqueWithoutOneRegroupementInput = {
    where: Prisma.DevisWhereUniqueInput;
    update: Prisma.XOR<Prisma.DevisUpdateWithoutOneRegroupementInput, Prisma.DevisUncheckedUpdateWithoutOneRegroupementInput>;
    create: Prisma.XOR<Prisma.DevisCreateWithoutOneRegroupementInput, Prisma.DevisUncheckedCreateWithoutOneRegroupementInput>;
};
export type DevisUpdateWithWhereUniqueWithoutOneRegroupementInput = {
    where: Prisma.DevisWhereUniqueInput;
    data: Prisma.XOR<Prisma.DevisUpdateWithoutOneRegroupementInput, Prisma.DevisUncheckedUpdateWithoutOneRegroupementInput>;
};
export type DevisUpdateManyWithWhereWithoutOneRegroupementInput = {
    where: Prisma.DevisScalarWhereInput;
    data: Prisma.XOR<Prisma.DevisUpdateManyMutationInput, Prisma.DevisUncheckedUpdateManyWithoutOneRegroupementInput>;
};
export type DevisScalarWhereInput = {
    AND?: Prisma.DevisScalarWhereInput | Prisma.DevisScalarWhereInput[];
    OR?: Prisma.DevisScalarWhereInput[];
    NOT?: Prisma.DevisScalarWhereInput | Prisma.DevisScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Devis"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Devis"> | string | null;
    DateEmission?: Prisma.DateTimeNullableFilter<"Devis"> | Date | string | null;
    Statut?: Prisma.IntFilter<"Devis"> | number;
    Remarque?: Prisma.StringNullableFilter<"Devis"> | string | null;
    TotalHT?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFilter<"Devis"> | string;
    ValidTo?: Prisma.DateTimeNullableFilter<"Devis"> | Date | string | null;
    Remise?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFilter<"Devis"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisCreateWithoutAllLignesDevisInput = {
    PK_UUID: string;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneRegroupement?: Prisma.MembresCreateNestedOneWithoutAllDevisInput;
};
export type DevisUncheckedCreateWithoutAllLignesDevisInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisCreateOrConnectWithoutAllLignesDevisInput = {
    where: Prisma.DevisWhereUniqueInput;
    create: Prisma.XOR<Prisma.DevisCreateWithoutAllLignesDevisInput, Prisma.DevisUncheckedCreateWithoutAllLignesDevisInput>;
};
export type DevisUpsertWithoutAllLignesDevisInput = {
    update: Prisma.XOR<Prisma.DevisUpdateWithoutAllLignesDevisInput, Prisma.DevisUncheckedUpdateWithoutAllLignesDevisInput>;
    create: Prisma.XOR<Prisma.DevisCreateWithoutAllLignesDevisInput, Prisma.DevisUncheckedCreateWithoutAllLignesDevisInput>;
    where?: Prisma.DevisWhereInput;
};
export type DevisUpdateToOneWithWhereWithoutAllLignesDevisInput = {
    where?: Prisma.DevisWhereInput;
    data: Prisma.XOR<Prisma.DevisUpdateWithoutAllLignesDevisInput, Prisma.DevisUncheckedUpdateWithoutAllLignesDevisInput>;
};
export type DevisUpdateWithoutAllLignesDevisInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    oneRegroupement?: Prisma.MembresUpdateOneWithoutAllDevisNestedInput;
};
export type DevisUncheckedUpdateWithoutAllLignesDevisInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisCreateManyOneRegroupementInput = {
    PK_UUID: string;
    DateEmission?: Date | string | null;
    Statut?: number;
    Remarque?: string | null;
    TotalHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: string;
    ValidTo?: Date | string | null;
    Remise?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisUpdateWithoutOneRegroupementInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    allLignesDevis?: Prisma.LignesDevisUpdateManyWithoutOneDevisNestedInput;
};
export type DevisUncheckedUpdateWithoutOneRegroupementInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    allLignesDevis?: Prisma.LignesDevisUncheckedUpdateManyWithoutOneDevisNestedInput;
};
export type DevisUncheckedUpdateManyWithoutOneRegroupementInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Statut?: Prisma.IntFieldUpdateOperationsInput | number;
    Remarque?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    TotalHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TotalTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    IDDevis?: Prisma.StringFieldUpdateOperationsInput | string;
    ValidTo?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Remise?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RemiseCalculee?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type DevisCountOutputType = {
    allLignesDevis: number;
};
export type DevisCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allLignesDevis?: boolean | DevisCountOutputTypeCountAllLignesDevisArgs;
};
export type DevisCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisCountOutputTypeSelect<ExtArgs> | null;
};
export type DevisCountOutputTypeCountAllLignesDevisArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LignesDevisWhereInput;
};
export type DevisSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    DateEmission?: boolean;
    Statut?: boolean;
    Remarque?: boolean;
    TotalHT?: boolean;
    TotalTVA?: boolean;
    IDDevis?: boolean;
    ValidTo?: boolean;
    Remise?: boolean;
    RemiseCalculee?: boolean;
    oneRegroupement?: boolean | Prisma.Devis$oneRegroupementArgs<ExtArgs>;
    allLignesDevis?: boolean | Prisma.Devis$allLignesDevisArgs<ExtArgs>;
    _count?: boolean | Prisma.DevisCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["devis"]>;
export type DevisSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    DateEmission?: boolean;
    Statut?: boolean;
    Remarque?: boolean;
    TotalHT?: boolean;
    TotalTVA?: boolean;
    IDDevis?: boolean;
    ValidTo?: boolean;
    Remise?: boolean;
    RemiseCalculee?: boolean;
    oneRegroupement?: boolean | Prisma.Devis$oneRegroupementArgs<ExtArgs>;
}, ExtArgs["result"]["devis"]>;
export type DevisSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    DateEmission?: boolean;
    Statut?: boolean;
    Remarque?: boolean;
    TotalHT?: boolean;
    TotalTVA?: boolean;
    IDDevis?: boolean;
    ValidTo?: boolean;
    Remise?: boolean;
    RemiseCalculee?: boolean;
    oneRegroupement?: boolean | Prisma.Devis$oneRegroupementArgs<ExtArgs>;
}, ExtArgs["result"]["devis"]>;
export type DevisSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    DateEmission?: boolean;
    Statut?: boolean;
    Remarque?: boolean;
    TotalHT?: boolean;
    TotalTVA?: boolean;
    IDDevis?: boolean;
    ValidTo?: boolean;
    Remise?: boolean;
    RemiseCalculee?: boolean;
};
export type DevisOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "DateEmission" | "Statut" | "Remarque" | "TotalHT" | "TotalTVA" | "IDDevis" | "ValidTo" | "Remise" | "RemiseCalculee", ExtArgs["result"]["devis"]>;
export type DevisInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneRegroupement?: boolean | Prisma.Devis$oneRegroupementArgs<ExtArgs>;
    allLignesDevis?: boolean | Prisma.Devis$allLignesDevisArgs<ExtArgs>;
    _count?: boolean | Prisma.DevisCountOutputTypeDefaultArgs<ExtArgs>;
};
export type DevisIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneRegroupement?: boolean | Prisma.Devis$oneRegroupementArgs<ExtArgs>;
};
export type DevisIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneRegroupement?: boolean | Prisma.Devis$oneRegroupementArgs<ExtArgs>;
};
export type $DevisPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Devis";
    objects: {
        oneRegroupement: Prisma.$MembresPayload<ExtArgs> | null;
        allLignesDevis: Prisma.$LignesDevisPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        DateEmission: Date | null;
        Statut: number;
        Remarque: string | null;
        TotalHT: runtime.Decimal;
        TotalTVA: runtime.Decimal;
        IDDevis: string;
        ValidTo: Date | null;
        Remise: runtime.Decimal;
        RemiseCalculee: runtime.Decimal;
    }, ExtArgs["result"]["devis"]>;
    composites: {};
};
export type DevisGetPayload<S extends boolean | null | undefined | DevisDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$DevisPayload, S>;
export type DevisCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<DevisFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: DevisCountAggregateInputType | true;
};
export interface DevisDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Devis'];
        meta: {
            name: 'Devis';
        };
    };
    findUnique<T extends DevisFindUniqueArgs>(args: Prisma.SelectSubset<T, DevisFindUniqueArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends DevisFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, DevisFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends DevisFindFirstArgs>(args?: Prisma.SelectSubset<T, DevisFindFirstArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends DevisFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, DevisFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends DevisFindManyArgs>(args?: Prisma.SelectSubset<T, DevisFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends DevisCreateArgs>(args: Prisma.SelectSubset<T, DevisCreateArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends DevisCreateManyArgs>(args?: Prisma.SelectSubset<T, DevisCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends DevisCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, DevisCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends DevisDeleteArgs>(args: Prisma.SelectSubset<T, DevisDeleteArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends DevisUpdateArgs>(args: Prisma.SelectSubset<T, DevisUpdateArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends DevisDeleteManyArgs>(args?: Prisma.SelectSubset<T, DevisDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends DevisUpdateManyArgs>(args: Prisma.SelectSubset<T, DevisUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends DevisUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, DevisUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends DevisUpsertArgs>(args: Prisma.SelectSubset<T, DevisUpsertArgs<ExtArgs>>): Prisma.Prisma__DevisClient<runtime.Types.Result.GetResult<Prisma.$DevisPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends DevisCountArgs>(args?: Prisma.Subset<T, DevisCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], DevisCountAggregateOutputType> : number>;
    aggregate<T extends DevisAggregateArgs>(args: Prisma.Subset<T, DevisAggregateArgs>): Prisma.PrismaPromise<GetDevisAggregateType<T>>;
    groupBy<T extends DevisGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: DevisGroupByArgs['orderBy'];
    } : {
        orderBy?: DevisGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, DevisGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDevisGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: DevisFieldRefs;
}
export interface Prisma__DevisClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneRegroupement<T extends Prisma.Devis$oneRegroupementArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Devis$oneRegroupementArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    allLignesDevis<T extends Prisma.Devis$allLignesDevisArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Devis$allLignesDevisArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LignesDevisPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface DevisFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Devis", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Devis", 'String'>;
    readonly DateEmission: Prisma.FieldRef<"Devis", 'DateTime'>;
    readonly Statut: Prisma.FieldRef<"Devis", 'Int'>;
    readonly Remarque: Prisma.FieldRef<"Devis", 'String'>;
    readonly TotalHT: Prisma.FieldRef<"Devis", 'Decimal'>;
    readonly TotalTVA: Prisma.FieldRef<"Devis", 'Decimal'>;
    readonly IDDevis: Prisma.FieldRef<"Devis", 'String'>;
    readonly ValidTo: Prisma.FieldRef<"Devis", 'DateTime'>;
    readonly Remise: Prisma.FieldRef<"Devis", 'Decimal'>;
    readonly RemiseCalculee: Prisma.FieldRef<"Devis", 'Decimal'>;
}
export type DevisFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where: Prisma.DevisWhereUniqueInput;
};
export type DevisFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where: Prisma.DevisWhereUniqueInput;
};
export type DevisFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where?: Prisma.DevisWhereInput;
    orderBy?: Prisma.DevisOrderByWithRelationInput | Prisma.DevisOrderByWithRelationInput[];
    cursor?: Prisma.DevisWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DevisScalarFieldEnum | Prisma.DevisScalarFieldEnum[];
};
export type DevisFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where?: Prisma.DevisWhereInput;
    orderBy?: Prisma.DevisOrderByWithRelationInput | Prisma.DevisOrderByWithRelationInput[];
    cursor?: Prisma.DevisWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DevisScalarFieldEnum | Prisma.DevisScalarFieldEnum[];
};
export type DevisFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where?: Prisma.DevisWhereInput;
    orderBy?: Prisma.DevisOrderByWithRelationInput | Prisma.DevisOrderByWithRelationInput[];
    cursor?: Prisma.DevisWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DevisScalarFieldEnum | Prisma.DevisScalarFieldEnum[];
};
export type DevisCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DevisCreateInput, Prisma.DevisUncheckedCreateInput>;
};
export type DevisCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.DevisCreateManyInput | Prisma.DevisCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DevisCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    data: Prisma.DevisCreateManyInput | Prisma.DevisCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.DevisIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type DevisUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DevisUpdateInput, Prisma.DevisUncheckedUpdateInput>;
    where: Prisma.DevisWhereUniqueInput;
};
export type DevisUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.DevisUpdateManyMutationInput, Prisma.DevisUncheckedUpdateManyInput>;
    where?: Prisma.DevisWhereInput;
    limit?: number;
};
export type DevisUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DevisUpdateManyMutationInput, Prisma.DevisUncheckedUpdateManyInput>;
    where?: Prisma.DevisWhereInput;
    limit?: number;
    include?: Prisma.DevisIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type DevisUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where: Prisma.DevisWhereUniqueInput;
    create: Prisma.XOR<Prisma.DevisCreateInput, Prisma.DevisUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.DevisUpdateInput, Prisma.DevisUncheckedUpdateInput>;
};
export type DevisDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
    where: Prisma.DevisWhereUniqueInput;
};
export type DevisDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DevisWhereInput;
    limit?: number;
};
export type Devis$oneRegroupementArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type Devis$allLignesDevisArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type DevisDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DevisSelect<ExtArgs> | null;
    omit?: Prisma.DevisOmit<ExtArgs> | null;
    include?: Prisma.DevisInclude<ExtArgs> | null;
};
