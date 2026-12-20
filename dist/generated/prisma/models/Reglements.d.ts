import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ReglementsModel = runtime.Types.Result.DefaultSelection<Prisma.$ReglementsPayload>;
export type AggregateReglements = {
    _count: ReglementsCountAggregateOutputType | null;
    _avg: ReglementsAvgAggregateOutputType | null;
    _sum: ReglementsSumAggregateOutputType | null;
    _min: ReglementsMinAggregateOutputType | null;
    _max: ReglementsMaxAggregateOutputType | null;
};
export type ReglementsAvgAggregateOutputType = {
    Montant: runtime.Decimal | null;
};
export type ReglementsSumAggregateOutputType = {
    Montant: runtime.Decimal | null;
};
export type ReglementsMinAggregateOutputType = {
    PK_UUID: string | null;
    FactureUUID: string | null;
    DateCloture: Date | null;
    TypePaiement: string | null;
    Montant: runtime.Decimal | null;
    RecuEspece: string | null;
    NumeroCheque: string | null;
    Banque: string | null;
    CotisationSociale: boolean | null;
    CodeImputation: string | null;
    DateEmission: Date | null;
};
export type ReglementsMaxAggregateOutputType = {
    PK_UUID: string | null;
    FactureUUID: string | null;
    DateCloture: Date | null;
    TypePaiement: string | null;
    Montant: runtime.Decimal | null;
    RecuEspece: string | null;
    NumeroCheque: string | null;
    Banque: string | null;
    CotisationSociale: boolean | null;
    CodeImputation: string | null;
    DateEmission: Date | null;
};
export type ReglementsCountAggregateOutputType = {
    PK_UUID: number;
    FactureUUID: number;
    DateCloture: number;
    TypePaiement: number;
    Montant: number;
    RecuEspece: number;
    NumeroCheque: number;
    Banque: number;
    CotisationSociale: number;
    CodeImputation: number;
    DateEmission: number;
    _all: number;
};
export type ReglementsAvgAggregateInputType = {
    Montant?: true;
};
export type ReglementsSumAggregateInputType = {
    Montant?: true;
};
export type ReglementsMinAggregateInputType = {
    PK_UUID?: true;
    FactureUUID?: true;
    DateCloture?: true;
    TypePaiement?: true;
    Montant?: true;
    RecuEspece?: true;
    NumeroCheque?: true;
    Banque?: true;
    CotisationSociale?: true;
    CodeImputation?: true;
    DateEmission?: true;
};
export type ReglementsMaxAggregateInputType = {
    PK_UUID?: true;
    FactureUUID?: true;
    DateCloture?: true;
    TypePaiement?: true;
    Montant?: true;
    RecuEspece?: true;
    NumeroCheque?: true;
    Banque?: true;
    CotisationSociale?: true;
    CodeImputation?: true;
    DateEmission?: true;
};
export type ReglementsCountAggregateInputType = {
    PK_UUID?: true;
    FactureUUID?: true;
    DateCloture?: true;
    TypePaiement?: true;
    Montant?: true;
    RecuEspece?: true;
    NumeroCheque?: true;
    Banque?: true;
    CotisationSociale?: true;
    CodeImputation?: true;
    DateEmission?: true;
    _all?: true;
};
export type ReglementsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReglementsWhereInput;
    orderBy?: Prisma.ReglementsOrderByWithRelationInput | Prisma.ReglementsOrderByWithRelationInput[];
    cursor?: Prisma.ReglementsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ReglementsCountAggregateInputType;
    _avg?: ReglementsAvgAggregateInputType;
    _sum?: ReglementsSumAggregateInputType;
    _min?: ReglementsMinAggregateInputType;
    _max?: ReglementsMaxAggregateInputType;
};
export type GetReglementsAggregateType<T extends ReglementsAggregateArgs> = {
    [P in keyof T & keyof AggregateReglements]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReglements[P]> : Prisma.GetScalarType<T[P], AggregateReglements[P]>;
};
export type ReglementsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReglementsWhereInput;
    orderBy?: Prisma.ReglementsOrderByWithAggregationInput | Prisma.ReglementsOrderByWithAggregationInput[];
    by: Prisma.ReglementsScalarFieldEnum[] | Prisma.ReglementsScalarFieldEnum;
    having?: Prisma.ReglementsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReglementsCountAggregateInputType | true;
    _avg?: ReglementsAvgAggregateInputType;
    _sum?: ReglementsSumAggregateInputType;
    _min?: ReglementsMinAggregateInputType;
    _max?: ReglementsMaxAggregateInputType;
};
export type ReglementsGroupByOutputType = {
    PK_UUID: string;
    FactureUUID: string | null;
    DateCloture: Date | null;
    TypePaiement: string;
    Montant: runtime.Decimal;
    RecuEspece: string;
    NumeroCheque: string;
    Banque: string;
    CotisationSociale: boolean;
    CodeImputation: string;
    DateEmission: Date | null;
    _count: ReglementsCountAggregateOutputType | null;
    _avg: ReglementsAvgAggregateOutputType | null;
    _sum: ReglementsSumAggregateOutputType | null;
    _min: ReglementsMinAggregateOutputType | null;
    _max: ReglementsMaxAggregateOutputType | null;
};
export type GetReglementsGroupByPayload<T extends ReglementsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReglementsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ReglementsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReglementsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReglementsGroupByOutputType[P]>;
}>>;
export type ReglementsWhereInput = {
    AND?: Prisma.ReglementsWhereInput | Prisma.ReglementsWhereInput[];
    OR?: Prisma.ReglementsWhereInput[];
    NOT?: Prisma.ReglementsWhereInput | Prisma.ReglementsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Reglements"> | string;
    FactureUUID?: Prisma.StringNullableFilter<"Reglements"> | string | null;
    DateCloture?: Prisma.DateTimeNullableFilter<"Reglements"> | Date | string | null;
    TypePaiement?: Prisma.StringFilter<"Reglements"> | string;
    Montant?: Prisma.DecimalFilter<"Reglements"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFilter<"Reglements"> | string;
    NumeroCheque?: Prisma.StringFilter<"Reglements"> | string;
    Banque?: Prisma.StringFilter<"Reglements"> | string;
    CotisationSociale?: Prisma.BoolFilter<"Reglements"> | boolean;
    CodeImputation?: Prisma.StringFilter<"Reglements"> | string;
    DateEmission?: Prisma.DateTimeNullableFilter<"Reglements"> | Date | string | null;
    oneFacture?: Prisma.XOR<Prisma.FacturesNullableScalarRelationFilter, Prisma.FacturesWhereInput> | null;
};
export type ReglementsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateCloture?: Prisma.SortOrderInput | Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    RecuEspece?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
    Banque?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrderInput | Prisma.SortOrder;
    oneFacture?: Prisma.FacturesOrderByWithRelationInput;
};
export type ReglementsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.ReglementsWhereInput | Prisma.ReglementsWhereInput[];
    OR?: Prisma.ReglementsWhereInput[];
    NOT?: Prisma.ReglementsWhereInput | Prisma.ReglementsWhereInput[];
    FactureUUID?: Prisma.StringNullableFilter<"Reglements"> | string | null;
    DateCloture?: Prisma.DateTimeNullableFilter<"Reglements"> | Date | string | null;
    TypePaiement?: Prisma.StringFilter<"Reglements"> | string;
    Montant?: Prisma.DecimalFilter<"Reglements"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFilter<"Reglements"> | string;
    NumeroCheque?: Prisma.StringFilter<"Reglements"> | string;
    Banque?: Prisma.StringFilter<"Reglements"> | string;
    CotisationSociale?: Prisma.BoolFilter<"Reglements"> | boolean;
    CodeImputation?: Prisma.StringFilter<"Reglements"> | string;
    DateEmission?: Prisma.DateTimeNullableFilter<"Reglements"> | Date | string | null;
    oneFacture?: Prisma.XOR<Prisma.FacturesNullableScalarRelationFilter, Prisma.FacturesWhereInput> | null;
}, "PK_UUID">;
export type ReglementsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateCloture?: Prisma.SortOrderInput | Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    RecuEspece?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
    Banque?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.ReglementsCountOrderByAggregateInput;
    _avg?: Prisma.ReglementsAvgOrderByAggregateInput;
    _max?: Prisma.ReglementsMaxOrderByAggregateInput;
    _min?: Prisma.ReglementsMinOrderByAggregateInput;
    _sum?: Prisma.ReglementsSumOrderByAggregateInput;
};
export type ReglementsScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReglementsScalarWhereWithAggregatesInput | Prisma.ReglementsScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReglementsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReglementsScalarWhereWithAggregatesInput | Prisma.ReglementsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Reglements"> | string;
    FactureUUID?: Prisma.StringNullableWithAggregatesFilter<"Reglements"> | string | null;
    DateCloture?: Prisma.DateTimeNullableWithAggregatesFilter<"Reglements"> | Date | string | null;
    TypePaiement?: Prisma.StringWithAggregatesFilter<"Reglements"> | string;
    Montant?: Prisma.DecimalWithAggregatesFilter<"Reglements"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringWithAggregatesFilter<"Reglements"> | string;
    NumeroCheque?: Prisma.StringWithAggregatesFilter<"Reglements"> | string;
    Banque?: Prisma.StringWithAggregatesFilter<"Reglements"> | string;
    CotisationSociale?: Prisma.BoolWithAggregatesFilter<"Reglements"> | boolean;
    CodeImputation?: Prisma.StringWithAggregatesFilter<"Reglements"> | string;
    DateEmission?: Prisma.DateTimeNullableWithAggregatesFilter<"Reglements"> | Date | string | null;
};
export type ReglementsCreateInput = {
    PK_UUID: string;
    DateCloture?: Date | string | null;
    TypePaiement?: string;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: string;
    NumeroCheque?: string;
    Banque?: string;
    CotisationSociale?: boolean;
    CodeImputation?: string;
    DateEmission?: Date | string | null;
    oneFacture?: Prisma.FacturesCreateNestedOneWithoutAllReglementsInput;
};
export type ReglementsUncheckedCreateInput = {
    PK_UUID: string;
    FactureUUID?: string | null;
    DateCloture?: Date | string | null;
    TypePaiement?: string;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: string;
    NumeroCheque?: string;
    Banque?: string;
    CotisationSociale?: boolean;
    CodeImputation?: string;
    DateEmission?: Date | string | null;
};
export type ReglementsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    oneFacture?: Prisma.FacturesUpdateOneWithoutAllReglementsNestedInput;
};
export type ReglementsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    FactureUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ReglementsCreateManyInput = {
    PK_UUID: string;
    FactureUUID?: string | null;
    DateCloture?: Date | string | null;
    TypePaiement?: string;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: string;
    NumeroCheque?: string;
    Banque?: string;
    CotisationSociale?: boolean;
    CodeImputation?: string;
    DateEmission?: Date | string | null;
};
export type ReglementsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ReglementsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    FactureUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ReglementsListRelationFilter = {
    every?: Prisma.ReglementsWhereInput;
    some?: Prisma.ReglementsWhereInput;
    none?: Prisma.ReglementsWhereInput;
};
export type ReglementsOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ReglementsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    RecuEspece?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
    Banque?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
};
export type ReglementsAvgOrderByAggregateInput = {
    Montant?: Prisma.SortOrder;
};
export type ReglementsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    RecuEspece?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
    Banque?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
};
export type ReglementsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    FactureUUID?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    RecuEspece?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
    Banque?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
};
export type ReglementsSumOrderByAggregateInput = {
    Montant?: Prisma.SortOrder;
};
export type ReglementsCreateNestedManyWithoutOneFactureInput = {
    create?: Prisma.XOR<Prisma.ReglementsCreateWithoutOneFactureInput, Prisma.ReglementsUncheckedCreateWithoutOneFactureInput> | Prisma.ReglementsCreateWithoutOneFactureInput[] | Prisma.ReglementsUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.ReglementsCreateOrConnectWithoutOneFactureInput | Prisma.ReglementsCreateOrConnectWithoutOneFactureInput[];
    createMany?: Prisma.ReglementsCreateManyOneFactureInputEnvelope;
    connect?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
};
export type ReglementsUncheckedCreateNestedManyWithoutOneFactureInput = {
    create?: Prisma.XOR<Prisma.ReglementsCreateWithoutOneFactureInput, Prisma.ReglementsUncheckedCreateWithoutOneFactureInput> | Prisma.ReglementsCreateWithoutOneFactureInput[] | Prisma.ReglementsUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.ReglementsCreateOrConnectWithoutOneFactureInput | Prisma.ReglementsCreateOrConnectWithoutOneFactureInput[];
    createMany?: Prisma.ReglementsCreateManyOneFactureInputEnvelope;
    connect?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
};
export type ReglementsUpdateManyWithoutOneFactureNestedInput = {
    create?: Prisma.XOR<Prisma.ReglementsCreateWithoutOneFactureInput, Prisma.ReglementsUncheckedCreateWithoutOneFactureInput> | Prisma.ReglementsCreateWithoutOneFactureInput[] | Prisma.ReglementsUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.ReglementsCreateOrConnectWithoutOneFactureInput | Prisma.ReglementsCreateOrConnectWithoutOneFactureInput[];
    upsert?: Prisma.ReglementsUpsertWithWhereUniqueWithoutOneFactureInput | Prisma.ReglementsUpsertWithWhereUniqueWithoutOneFactureInput[];
    createMany?: Prisma.ReglementsCreateManyOneFactureInputEnvelope;
    set?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    disconnect?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    delete?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    connect?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    update?: Prisma.ReglementsUpdateWithWhereUniqueWithoutOneFactureInput | Prisma.ReglementsUpdateWithWhereUniqueWithoutOneFactureInput[];
    updateMany?: Prisma.ReglementsUpdateManyWithWhereWithoutOneFactureInput | Prisma.ReglementsUpdateManyWithWhereWithoutOneFactureInput[];
    deleteMany?: Prisma.ReglementsScalarWhereInput | Prisma.ReglementsScalarWhereInput[];
};
export type ReglementsUncheckedUpdateManyWithoutOneFactureNestedInput = {
    create?: Prisma.XOR<Prisma.ReglementsCreateWithoutOneFactureInput, Prisma.ReglementsUncheckedCreateWithoutOneFactureInput> | Prisma.ReglementsCreateWithoutOneFactureInput[] | Prisma.ReglementsUncheckedCreateWithoutOneFactureInput[];
    connectOrCreate?: Prisma.ReglementsCreateOrConnectWithoutOneFactureInput | Prisma.ReglementsCreateOrConnectWithoutOneFactureInput[];
    upsert?: Prisma.ReglementsUpsertWithWhereUniqueWithoutOneFactureInput | Prisma.ReglementsUpsertWithWhereUniqueWithoutOneFactureInput[];
    createMany?: Prisma.ReglementsCreateManyOneFactureInputEnvelope;
    set?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    disconnect?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    delete?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    connect?: Prisma.ReglementsWhereUniqueInput | Prisma.ReglementsWhereUniqueInput[];
    update?: Prisma.ReglementsUpdateWithWhereUniqueWithoutOneFactureInput | Prisma.ReglementsUpdateWithWhereUniqueWithoutOneFactureInput[];
    updateMany?: Prisma.ReglementsUpdateManyWithWhereWithoutOneFactureInput | Prisma.ReglementsUpdateManyWithWhereWithoutOneFactureInput[];
    deleteMany?: Prisma.ReglementsScalarWhereInput | Prisma.ReglementsScalarWhereInput[];
};
export type ReglementsCreateWithoutOneFactureInput = {
    PK_UUID: string;
    DateCloture?: Date | string | null;
    TypePaiement?: string;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: string;
    NumeroCheque?: string;
    Banque?: string;
    CotisationSociale?: boolean;
    CodeImputation?: string;
    DateEmission?: Date | string | null;
};
export type ReglementsUncheckedCreateWithoutOneFactureInput = {
    PK_UUID: string;
    DateCloture?: Date | string | null;
    TypePaiement?: string;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: string;
    NumeroCheque?: string;
    Banque?: string;
    CotisationSociale?: boolean;
    CodeImputation?: string;
    DateEmission?: Date | string | null;
};
export type ReglementsCreateOrConnectWithoutOneFactureInput = {
    where: Prisma.ReglementsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ReglementsCreateWithoutOneFactureInput, Prisma.ReglementsUncheckedCreateWithoutOneFactureInput>;
};
export type ReglementsCreateManyOneFactureInputEnvelope = {
    data: Prisma.ReglementsCreateManyOneFactureInput | Prisma.ReglementsCreateManyOneFactureInput[];
    skipDuplicates?: boolean;
};
export type ReglementsUpsertWithWhereUniqueWithoutOneFactureInput = {
    where: Prisma.ReglementsWhereUniqueInput;
    update: Prisma.XOR<Prisma.ReglementsUpdateWithoutOneFactureInput, Prisma.ReglementsUncheckedUpdateWithoutOneFactureInput>;
    create: Prisma.XOR<Prisma.ReglementsCreateWithoutOneFactureInput, Prisma.ReglementsUncheckedCreateWithoutOneFactureInput>;
};
export type ReglementsUpdateWithWhereUniqueWithoutOneFactureInput = {
    where: Prisma.ReglementsWhereUniqueInput;
    data: Prisma.XOR<Prisma.ReglementsUpdateWithoutOneFactureInput, Prisma.ReglementsUncheckedUpdateWithoutOneFactureInput>;
};
export type ReglementsUpdateManyWithWhereWithoutOneFactureInput = {
    where: Prisma.ReglementsScalarWhereInput;
    data: Prisma.XOR<Prisma.ReglementsUpdateManyMutationInput, Prisma.ReglementsUncheckedUpdateManyWithoutOneFactureInput>;
};
export type ReglementsScalarWhereInput = {
    AND?: Prisma.ReglementsScalarWhereInput | Prisma.ReglementsScalarWhereInput[];
    OR?: Prisma.ReglementsScalarWhereInput[];
    NOT?: Prisma.ReglementsScalarWhereInput | Prisma.ReglementsScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Reglements"> | string;
    FactureUUID?: Prisma.StringNullableFilter<"Reglements"> | string | null;
    DateCloture?: Prisma.DateTimeNullableFilter<"Reglements"> | Date | string | null;
    TypePaiement?: Prisma.StringFilter<"Reglements"> | string;
    Montant?: Prisma.DecimalFilter<"Reglements"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFilter<"Reglements"> | string;
    NumeroCheque?: Prisma.StringFilter<"Reglements"> | string;
    Banque?: Prisma.StringFilter<"Reglements"> | string;
    CotisationSociale?: Prisma.BoolFilter<"Reglements"> | boolean;
    CodeImputation?: Prisma.StringFilter<"Reglements"> | string;
    DateEmission?: Prisma.DateTimeNullableFilter<"Reglements"> | Date | string | null;
};
export type ReglementsCreateManyOneFactureInput = {
    PK_UUID: string;
    DateCloture?: Date | string | null;
    TypePaiement?: string;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: string;
    NumeroCheque?: string;
    Banque?: string;
    CotisationSociale?: boolean;
    CodeImputation?: string;
    DateEmission?: Date | string | null;
};
export type ReglementsUpdateWithoutOneFactureInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ReglementsUncheckedUpdateWithoutOneFactureInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ReglementsUncheckedUpdateManyWithoutOneFactureInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    RecuEspece?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
    Banque?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ReglementsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    DateCloture?: boolean;
    TypePaiement?: boolean;
    Montant?: boolean;
    RecuEspece?: boolean;
    NumeroCheque?: boolean;
    Banque?: boolean;
    CotisationSociale?: boolean;
    CodeImputation?: boolean;
    DateEmission?: boolean;
    oneFacture?: boolean | Prisma.Reglements$oneFactureArgs<ExtArgs>;
}, ExtArgs["result"]["reglements"]>;
export type ReglementsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    DateCloture?: boolean;
    TypePaiement?: boolean;
    Montant?: boolean;
    RecuEspece?: boolean;
    NumeroCheque?: boolean;
    Banque?: boolean;
    CotisationSociale?: boolean;
    CodeImputation?: boolean;
    DateEmission?: boolean;
    oneFacture?: boolean | Prisma.Reglements$oneFactureArgs<ExtArgs>;
}, ExtArgs["result"]["reglements"]>;
export type ReglementsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    DateCloture?: boolean;
    TypePaiement?: boolean;
    Montant?: boolean;
    RecuEspece?: boolean;
    NumeroCheque?: boolean;
    Banque?: boolean;
    CotisationSociale?: boolean;
    CodeImputation?: boolean;
    DateEmission?: boolean;
    oneFacture?: boolean | Prisma.Reglements$oneFactureArgs<ExtArgs>;
}, ExtArgs["result"]["reglements"]>;
export type ReglementsSelectScalar = {
    PK_UUID?: boolean;
    FactureUUID?: boolean;
    DateCloture?: boolean;
    TypePaiement?: boolean;
    Montant?: boolean;
    RecuEspece?: boolean;
    NumeroCheque?: boolean;
    Banque?: boolean;
    CotisationSociale?: boolean;
    CodeImputation?: boolean;
    DateEmission?: boolean;
};
export type ReglementsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "FactureUUID" | "DateCloture" | "TypePaiement" | "Montant" | "RecuEspece" | "NumeroCheque" | "Banque" | "CotisationSociale" | "CodeImputation" | "DateEmission", ExtArgs["result"]["reglements"]>;
export type ReglementsInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneFacture?: boolean | Prisma.Reglements$oneFactureArgs<ExtArgs>;
};
export type ReglementsIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneFacture?: boolean | Prisma.Reglements$oneFactureArgs<ExtArgs>;
};
export type ReglementsIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneFacture?: boolean | Prisma.Reglements$oneFactureArgs<ExtArgs>;
};
export type $ReglementsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Reglements";
    objects: {
        oneFacture: Prisma.$FacturesPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        FactureUUID: string | null;
        DateCloture: Date | null;
        TypePaiement: string;
        Montant: runtime.Decimal;
        RecuEspece: string;
        NumeroCheque: string;
        Banque: string;
        CotisationSociale: boolean;
        CodeImputation: string;
        DateEmission: Date | null;
    }, ExtArgs["result"]["reglements"]>;
    composites: {};
};
export type ReglementsGetPayload<S extends boolean | null | undefined | ReglementsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReglementsPayload, S>;
export type ReglementsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReglementsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReglementsCountAggregateInputType | true;
};
export interface ReglementsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Reglements'];
        meta: {
            name: 'Reglements';
        };
    };
    findUnique<T extends ReglementsFindUniqueArgs>(args: Prisma.SelectSubset<T, ReglementsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ReglementsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReglementsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ReglementsFindFirstArgs>(args?: Prisma.SelectSubset<T, ReglementsFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ReglementsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReglementsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ReglementsFindManyArgs>(args?: Prisma.SelectSubset<T, ReglementsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ReglementsCreateArgs>(args: Prisma.SelectSubset<T, ReglementsCreateArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ReglementsCreateManyArgs>(args?: Prisma.SelectSubset<T, ReglementsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ReglementsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReglementsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ReglementsDeleteArgs>(args: Prisma.SelectSubset<T, ReglementsDeleteArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ReglementsUpdateArgs>(args: Prisma.SelectSubset<T, ReglementsUpdateArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ReglementsDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReglementsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ReglementsUpdateManyArgs>(args: Prisma.SelectSubset<T, ReglementsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ReglementsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReglementsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ReglementsUpsertArgs>(args: Prisma.SelectSubset<T, ReglementsUpsertArgs<ExtArgs>>): Prisma.Prisma__ReglementsClient<runtime.Types.Result.GetResult<Prisma.$ReglementsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ReglementsCountArgs>(args?: Prisma.Subset<T, ReglementsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReglementsCountAggregateOutputType> : number>;
    aggregate<T extends ReglementsAggregateArgs>(args: Prisma.Subset<T, ReglementsAggregateArgs>): Prisma.PrismaPromise<GetReglementsAggregateType<T>>;
    groupBy<T extends ReglementsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ReglementsGroupByArgs['orderBy'];
    } : {
        orderBy?: ReglementsGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ReglementsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReglementsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ReglementsFieldRefs;
}
export interface Prisma__ReglementsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneFacture<T extends Prisma.Reglements$oneFactureArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Reglements$oneFactureArgs<ExtArgs>>): Prisma.Prisma__FacturesClient<runtime.Types.Result.GetResult<Prisma.$FacturesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ReglementsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Reglements", 'String'>;
    readonly FactureUUID: Prisma.FieldRef<"Reglements", 'String'>;
    readonly DateCloture: Prisma.FieldRef<"Reglements", 'DateTime'>;
    readonly TypePaiement: Prisma.FieldRef<"Reglements", 'String'>;
    readonly Montant: Prisma.FieldRef<"Reglements", 'Decimal'>;
    readonly RecuEspece: Prisma.FieldRef<"Reglements", 'String'>;
    readonly NumeroCheque: Prisma.FieldRef<"Reglements", 'String'>;
    readonly Banque: Prisma.FieldRef<"Reglements", 'String'>;
    readonly CotisationSociale: Prisma.FieldRef<"Reglements", 'Boolean'>;
    readonly CodeImputation: Prisma.FieldRef<"Reglements", 'String'>;
    readonly DateEmission: Prisma.FieldRef<"Reglements", 'DateTime'>;
}
export type ReglementsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where: Prisma.ReglementsWhereUniqueInput;
};
export type ReglementsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where: Prisma.ReglementsWhereUniqueInput;
};
export type ReglementsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where?: Prisma.ReglementsWhereInput;
    orderBy?: Prisma.ReglementsOrderByWithRelationInput | Prisma.ReglementsOrderByWithRelationInput[];
    cursor?: Prisma.ReglementsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ReglementsScalarFieldEnum | Prisma.ReglementsScalarFieldEnum[];
};
export type ReglementsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where?: Prisma.ReglementsWhereInput;
    orderBy?: Prisma.ReglementsOrderByWithRelationInput | Prisma.ReglementsOrderByWithRelationInput[];
    cursor?: Prisma.ReglementsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ReglementsScalarFieldEnum | Prisma.ReglementsScalarFieldEnum[];
};
export type ReglementsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where?: Prisma.ReglementsWhereInput;
    orderBy?: Prisma.ReglementsOrderByWithRelationInput | Prisma.ReglementsOrderByWithRelationInput[];
    cursor?: Prisma.ReglementsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ReglementsScalarFieldEnum | Prisma.ReglementsScalarFieldEnum[];
};
export type ReglementsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ReglementsCreateInput, Prisma.ReglementsUncheckedCreateInput>;
};
export type ReglementsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ReglementsCreateManyInput | Prisma.ReglementsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ReglementsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    data: Prisma.ReglementsCreateManyInput | Prisma.ReglementsCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ReglementsIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ReglementsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ReglementsUpdateInput, Prisma.ReglementsUncheckedUpdateInput>;
    where: Prisma.ReglementsWhereUniqueInput;
};
export type ReglementsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ReglementsUpdateManyMutationInput, Prisma.ReglementsUncheckedUpdateManyInput>;
    where?: Prisma.ReglementsWhereInput;
    limit?: number;
};
export type ReglementsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ReglementsUpdateManyMutationInput, Prisma.ReglementsUncheckedUpdateManyInput>;
    where?: Prisma.ReglementsWhereInput;
    limit?: number;
    include?: Prisma.ReglementsIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ReglementsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where: Prisma.ReglementsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ReglementsCreateInput, Prisma.ReglementsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ReglementsUpdateInput, Prisma.ReglementsUncheckedUpdateInput>;
};
export type ReglementsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
    where: Prisma.ReglementsWhereUniqueInput;
};
export type ReglementsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReglementsWhereInput;
    limit?: number;
};
export type Reglements$oneFactureArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.FacturesSelect<ExtArgs> | null;
    omit?: Prisma.FacturesOmit<ExtArgs> | null;
    include?: Prisma.FacturesInclude<ExtArgs> | null;
    where?: Prisma.FacturesWhereInput;
};
export type ReglementsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ReglementsSelect<ExtArgs> | null;
    omit?: Prisma.ReglementsOmit<ExtArgs> | null;
    include?: Prisma.ReglementsInclude<ExtArgs> | null;
};
