import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type CaisseModel = runtime.Types.Result.DefaultSelection<Prisma.$CaissePayload>;
export type AggregateCaisse = {
    _count: CaisseCountAggregateOutputType | null;
    _avg: CaisseAvgAggregateOutputType | null;
    _sum: CaisseSumAggregateOutputType | null;
    _min: CaisseMinAggregateOutputType | null;
    _max: CaisseMaxAggregateOutputType | null;
};
export type CaisseAvgAggregateOutputType = {
    MontantHT: runtime.Decimal | null;
    MontantTVA: runtime.Decimal | null;
    MontantTTC: runtime.Decimal | null;
};
export type CaisseSumAggregateOutputType = {
    MontantHT: runtime.Decimal | null;
    MontantTVA: runtime.Decimal | null;
    MontantTTC: runtime.Decimal | null;
};
export type CaisseMinAggregateOutputType = {
    PK_UUID: string | null;
    ReglementUUID: string | null;
    DateEmission: Date | null;
    Description: string | null;
    MontantHT: runtime.Decimal | null;
    MontantTVA: runtime.Decimal | null;
    MontantTTC: runtime.Decimal | null;
    CodeImputation: string | null;
    Recette: boolean | null;
    DateCloture: Date | null;
    Verifie: boolean | null;
    Checksum: string | null;
    PieceNumero: string | null;
    CotisationSociale: boolean | null;
    TypePaiement: string | null;
    NumeroCheque: string | null;
};
export type CaisseMaxAggregateOutputType = {
    PK_UUID: string | null;
    ReglementUUID: string | null;
    DateEmission: Date | null;
    Description: string | null;
    MontantHT: runtime.Decimal | null;
    MontantTVA: runtime.Decimal | null;
    MontantTTC: runtime.Decimal | null;
    CodeImputation: string | null;
    Recette: boolean | null;
    DateCloture: Date | null;
    Verifie: boolean | null;
    Checksum: string | null;
    PieceNumero: string | null;
    CotisationSociale: boolean | null;
    TypePaiement: string | null;
    NumeroCheque: string | null;
};
export type CaisseCountAggregateOutputType = {
    PK_UUID: number;
    ReglementUUID: number;
    DateEmission: number;
    Description: number;
    MontantHT: number;
    MontantTVA: number;
    MontantTTC: number;
    CodeImputation: number;
    Recette: number;
    DateCloture: number;
    Verifie: number;
    Checksum: number;
    PieceNumero: number;
    CotisationSociale: number;
    TypePaiement: number;
    NumeroCheque: number;
    _all: number;
};
export type CaisseAvgAggregateInputType = {
    MontantHT?: true;
    MontantTVA?: true;
    MontantTTC?: true;
};
export type CaisseSumAggregateInputType = {
    MontantHT?: true;
    MontantTVA?: true;
    MontantTTC?: true;
};
export type CaisseMinAggregateInputType = {
    PK_UUID?: true;
    ReglementUUID?: true;
    DateEmission?: true;
    Description?: true;
    MontantHT?: true;
    MontantTVA?: true;
    MontantTTC?: true;
    CodeImputation?: true;
    Recette?: true;
    DateCloture?: true;
    Verifie?: true;
    Checksum?: true;
    PieceNumero?: true;
    CotisationSociale?: true;
    TypePaiement?: true;
    NumeroCheque?: true;
};
export type CaisseMaxAggregateInputType = {
    PK_UUID?: true;
    ReglementUUID?: true;
    DateEmission?: true;
    Description?: true;
    MontantHT?: true;
    MontantTVA?: true;
    MontantTTC?: true;
    CodeImputation?: true;
    Recette?: true;
    DateCloture?: true;
    Verifie?: true;
    Checksum?: true;
    PieceNumero?: true;
    CotisationSociale?: true;
    TypePaiement?: true;
    NumeroCheque?: true;
};
export type CaisseCountAggregateInputType = {
    PK_UUID?: true;
    ReglementUUID?: true;
    DateEmission?: true;
    Description?: true;
    MontantHT?: true;
    MontantTVA?: true;
    MontantTTC?: true;
    CodeImputation?: true;
    Recette?: true;
    DateCloture?: true;
    Verifie?: true;
    Checksum?: true;
    PieceNumero?: true;
    CotisationSociale?: true;
    TypePaiement?: true;
    NumeroCheque?: true;
    _all?: true;
};
export type CaisseAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CaisseWhereInput;
    orderBy?: Prisma.CaisseOrderByWithRelationInput | Prisma.CaisseOrderByWithRelationInput[];
    cursor?: Prisma.CaisseWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | CaisseCountAggregateInputType;
    _avg?: CaisseAvgAggregateInputType;
    _sum?: CaisseSumAggregateInputType;
    _min?: CaisseMinAggregateInputType;
    _max?: CaisseMaxAggregateInputType;
};
export type GetCaisseAggregateType<T extends CaisseAggregateArgs> = {
    [P in keyof T & keyof AggregateCaisse]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateCaisse[P]> : Prisma.GetScalarType<T[P], AggregateCaisse[P]>;
};
export type CaisseGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CaisseWhereInput;
    orderBy?: Prisma.CaisseOrderByWithAggregationInput | Prisma.CaisseOrderByWithAggregationInput[];
    by: Prisma.CaisseScalarFieldEnum[] | Prisma.CaisseScalarFieldEnum;
    having?: Prisma.CaisseScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: CaisseCountAggregateInputType | true;
    _avg?: CaisseAvgAggregateInputType;
    _sum?: CaisseSumAggregateInputType;
    _min?: CaisseMinAggregateInputType;
    _max?: CaisseMaxAggregateInputType;
};
export type CaisseGroupByOutputType = {
    PK_UUID: string;
    ReglementUUID: string | null;
    DateEmission: Date | null;
    Description: string;
    MontantHT: runtime.Decimal;
    MontantTVA: runtime.Decimal;
    MontantTTC: runtime.Decimal;
    CodeImputation: string;
    Recette: boolean;
    DateCloture: Date | null;
    Verifie: boolean;
    Checksum: string;
    PieceNumero: string;
    CotisationSociale: boolean;
    TypePaiement: string;
    NumeroCheque: string;
    _count: CaisseCountAggregateOutputType | null;
    _avg: CaisseAvgAggregateOutputType | null;
    _sum: CaisseSumAggregateOutputType | null;
    _min: CaisseMinAggregateOutputType | null;
    _max: CaisseMaxAggregateOutputType | null;
};
export type GetCaisseGroupByPayload<T extends CaisseGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<CaisseGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof CaisseGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], CaisseGroupByOutputType[P]> : Prisma.GetScalarType<T[P], CaisseGroupByOutputType[P]>;
}>>;
export type CaisseWhereInput = {
    AND?: Prisma.CaisseWhereInput | Prisma.CaisseWhereInput[];
    OR?: Prisma.CaisseWhereInput[];
    NOT?: Prisma.CaisseWhereInput | Prisma.CaisseWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Caisse"> | string;
    ReglementUUID?: Prisma.StringNullableFilter<"Caisse"> | string | null;
    DateEmission?: Prisma.DateTimeNullableFilter<"Caisse"> | Date | string | null;
    Description?: Prisma.StringFilter<"Caisse"> | string;
    MontantHT?: Prisma.DecimalFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringFilter<"Caisse"> | string;
    Recette?: Prisma.BoolFilter<"Caisse"> | boolean;
    DateCloture?: Prisma.DateTimeNullableFilter<"Caisse"> | Date | string | null;
    Verifie?: Prisma.BoolFilter<"Caisse"> | boolean;
    Checksum?: Prisma.StringFilter<"Caisse"> | string;
    PieceNumero?: Prisma.StringFilter<"Caisse"> | string;
    CotisationSociale?: Prisma.BoolFilter<"Caisse"> | boolean;
    TypePaiement?: Prisma.StringFilter<"Caisse"> | string;
    NumeroCheque?: Prisma.StringFilter<"Caisse"> | string;
};
export type CaisseOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    ReglementUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateEmission?: Prisma.SortOrderInput | Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    Recette?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrderInput | Prisma.SortOrder;
    Verifie?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    PieceNumero?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
};
export type CaisseWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.CaisseWhereInput | Prisma.CaisseWhereInput[];
    OR?: Prisma.CaisseWhereInput[];
    NOT?: Prisma.CaisseWhereInput | Prisma.CaisseWhereInput[];
    ReglementUUID?: Prisma.StringNullableFilter<"Caisse"> | string | null;
    DateEmission?: Prisma.DateTimeNullableFilter<"Caisse"> | Date | string | null;
    Description?: Prisma.StringFilter<"Caisse"> | string;
    MontantHT?: Prisma.DecimalFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringFilter<"Caisse"> | string;
    Recette?: Prisma.BoolFilter<"Caisse"> | boolean;
    DateCloture?: Prisma.DateTimeNullableFilter<"Caisse"> | Date | string | null;
    Verifie?: Prisma.BoolFilter<"Caisse"> | boolean;
    Checksum?: Prisma.StringFilter<"Caisse"> | string;
    PieceNumero?: Prisma.StringFilter<"Caisse"> | string;
    CotisationSociale?: Prisma.BoolFilter<"Caisse"> | boolean;
    TypePaiement?: Prisma.StringFilter<"Caisse"> | string;
    NumeroCheque?: Prisma.StringFilter<"Caisse"> | string;
}, "PK_UUID">;
export type CaisseOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    ReglementUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateEmission?: Prisma.SortOrderInput | Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    Recette?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrderInput | Prisma.SortOrder;
    Verifie?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    PieceNumero?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
    _count?: Prisma.CaisseCountOrderByAggregateInput;
    _avg?: Prisma.CaisseAvgOrderByAggregateInput;
    _max?: Prisma.CaisseMaxOrderByAggregateInput;
    _min?: Prisma.CaisseMinOrderByAggregateInput;
    _sum?: Prisma.CaisseSumOrderByAggregateInput;
};
export type CaisseScalarWhereWithAggregatesInput = {
    AND?: Prisma.CaisseScalarWhereWithAggregatesInput | Prisma.CaisseScalarWhereWithAggregatesInput[];
    OR?: Prisma.CaisseScalarWhereWithAggregatesInput[];
    NOT?: Prisma.CaisseScalarWhereWithAggregatesInput | Prisma.CaisseScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
    ReglementUUID?: Prisma.StringNullableWithAggregatesFilter<"Caisse"> | string | null;
    DateEmission?: Prisma.DateTimeNullableWithAggregatesFilter<"Caisse"> | Date | string | null;
    Description?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
    MontantHT?: Prisma.DecimalWithAggregatesFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalWithAggregatesFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalWithAggregatesFilter<"Caisse"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
    Recette?: Prisma.BoolWithAggregatesFilter<"Caisse"> | boolean;
    DateCloture?: Prisma.DateTimeNullableWithAggregatesFilter<"Caisse"> | Date | string | null;
    Verifie?: Prisma.BoolWithAggregatesFilter<"Caisse"> | boolean;
    Checksum?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
    PieceNumero?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
    CotisationSociale?: Prisma.BoolWithAggregatesFilter<"Caisse"> | boolean;
    TypePaiement?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
    NumeroCheque?: Prisma.StringWithAggregatesFilter<"Caisse"> | string;
};
export type CaisseCreateInput = {
    PK_UUID: string;
    ReglementUUID?: string | null;
    DateEmission?: Date | string | null;
    Description?: string;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: string;
    Recette?: boolean;
    DateCloture?: Date | string | null;
    Verifie?: boolean;
    Checksum?: string;
    PieceNumero?: string;
    CotisationSociale?: boolean;
    TypePaiement?: string;
    NumeroCheque?: string;
};
export type CaisseUncheckedCreateInput = {
    PK_UUID: string;
    ReglementUUID?: string | null;
    DateEmission?: Date | string | null;
    Description?: string;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: string;
    Recette?: boolean;
    DateCloture?: Date | string | null;
    Verifie?: boolean;
    Checksum?: string;
    PieceNumero?: string;
    CotisationSociale?: boolean;
    TypePaiement?: string;
    NumeroCheque?: string;
};
export type CaisseUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ReglementUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    Recette?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Verifie?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    PieceNumero?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type CaisseUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ReglementUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    Recette?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Verifie?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    PieceNumero?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type CaisseCreateManyInput = {
    PK_UUID: string;
    ReglementUUID?: string | null;
    DateEmission?: Date | string | null;
    Description?: string;
    MontantHT?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: string;
    Recette?: boolean;
    DateCloture?: Date | string | null;
    Verifie?: boolean;
    Checksum?: string;
    PieceNumero?: string;
    CotisationSociale?: boolean;
    TypePaiement?: string;
    NumeroCheque?: string;
};
export type CaisseUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ReglementUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    Recette?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Verifie?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    PieceNumero?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type CaisseUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ReglementUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateEmission?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    MontantHT?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    MontantTTC?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    CodeImputation?: Prisma.StringFieldUpdateOperationsInput | string;
    Recette?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateCloture?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Verifie?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    PieceNumero?: Prisma.StringFieldUpdateOperationsInput | string;
    CotisationSociale?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    TypePaiement?: Prisma.StringFieldUpdateOperationsInput | string;
    NumeroCheque?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type CaisseCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    ReglementUUID?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    Recette?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrder;
    Verifie?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    PieceNumero?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
};
export type CaisseAvgOrderByAggregateInput = {
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
};
export type CaisseMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    ReglementUUID?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    Recette?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrder;
    Verifie?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    PieceNumero?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
};
export type CaisseMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    ReglementUUID?: Prisma.SortOrder;
    DateEmission?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
    CodeImputation?: Prisma.SortOrder;
    Recette?: Prisma.SortOrder;
    DateCloture?: Prisma.SortOrder;
    Verifie?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    PieceNumero?: Prisma.SortOrder;
    CotisationSociale?: Prisma.SortOrder;
    TypePaiement?: Prisma.SortOrder;
    NumeroCheque?: Prisma.SortOrder;
};
export type CaisseSumOrderByAggregateInput = {
    MontantHT?: Prisma.SortOrder;
    MontantTVA?: Prisma.SortOrder;
    MontantTTC?: Prisma.SortOrder;
};
export type CaisseSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    ReglementUUID?: boolean;
    DateEmission?: boolean;
    Description?: boolean;
    MontantHT?: boolean;
    MontantTVA?: boolean;
    MontantTTC?: boolean;
    CodeImputation?: boolean;
    Recette?: boolean;
    DateCloture?: boolean;
    Verifie?: boolean;
    Checksum?: boolean;
    PieceNumero?: boolean;
    CotisationSociale?: boolean;
    TypePaiement?: boolean;
    NumeroCheque?: boolean;
}, ExtArgs["result"]["caisse"]>;
export type CaisseSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    ReglementUUID?: boolean;
    DateEmission?: boolean;
    Description?: boolean;
    MontantHT?: boolean;
    MontantTVA?: boolean;
    MontantTTC?: boolean;
    CodeImputation?: boolean;
    Recette?: boolean;
    DateCloture?: boolean;
    Verifie?: boolean;
    Checksum?: boolean;
    PieceNumero?: boolean;
    CotisationSociale?: boolean;
    TypePaiement?: boolean;
    NumeroCheque?: boolean;
}, ExtArgs["result"]["caisse"]>;
export type CaisseSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    ReglementUUID?: boolean;
    DateEmission?: boolean;
    Description?: boolean;
    MontantHT?: boolean;
    MontantTVA?: boolean;
    MontantTTC?: boolean;
    CodeImputation?: boolean;
    Recette?: boolean;
    DateCloture?: boolean;
    Verifie?: boolean;
    Checksum?: boolean;
    PieceNumero?: boolean;
    CotisationSociale?: boolean;
    TypePaiement?: boolean;
    NumeroCheque?: boolean;
}, ExtArgs["result"]["caisse"]>;
export type CaisseSelectScalar = {
    PK_UUID?: boolean;
    ReglementUUID?: boolean;
    DateEmission?: boolean;
    Description?: boolean;
    MontantHT?: boolean;
    MontantTVA?: boolean;
    MontantTTC?: boolean;
    CodeImputation?: boolean;
    Recette?: boolean;
    DateCloture?: boolean;
    Verifie?: boolean;
    Checksum?: boolean;
    PieceNumero?: boolean;
    CotisationSociale?: boolean;
    TypePaiement?: boolean;
    NumeroCheque?: boolean;
};
export type CaisseOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "ReglementUUID" | "DateEmission" | "Description" | "MontantHT" | "MontantTVA" | "MontantTTC" | "CodeImputation" | "Recette" | "DateCloture" | "Verifie" | "Checksum" | "PieceNumero" | "CotisationSociale" | "TypePaiement" | "NumeroCheque", ExtArgs["result"]["caisse"]>;
export type $CaissePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Caisse";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        ReglementUUID: string | null;
        DateEmission: Date | null;
        Description: string;
        MontantHT: runtime.Decimal;
        MontantTVA: runtime.Decimal;
        MontantTTC: runtime.Decimal;
        CodeImputation: string;
        Recette: boolean;
        DateCloture: Date | null;
        Verifie: boolean;
        Checksum: string;
        PieceNumero: string;
        CotisationSociale: boolean;
        TypePaiement: string;
        NumeroCheque: string;
    }, ExtArgs["result"]["caisse"]>;
    composites: {};
};
export type CaisseGetPayload<S extends boolean | null | undefined | CaisseDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$CaissePayload, S>;
export type CaisseCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<CaisseFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: CaisseCountAggregateInputType | true;
};
export interface CaisseDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Caisse'];
        meta: {
            name: 'Caisse';
        };
    };
    findUnique<T extends CaisseFindUniqueArgs>(args: Prisma.SelectSubset<T, CaisseFindUniqueArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends CaisseFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, CaisseFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends CaisseFindFirstArgs>(args?: Prisma.SelectSubset<T, CaisseFindFirstArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends CaisseFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, CaisseFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends CaisseFindManyArgs>(args?: Prisma.SelectSubset<T, CaisseFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends CaisseCreateArgs>(args: Prisma.SelectSubset<T, CaisseCreateArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends CaisseCreateManyArgs>(args?: Prisma.SelectSubset<T, CaisseCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends CaisseCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, CaisseCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends CaisseDeleteArgs>(args: Prisma.SelectSubset<T, CaisseDeleteArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends CaisseUpdateArgs>(args: Prisma.SelectSubset<T, CaisseUpdateArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends CaisseDeleteManyArgs>(args?: Prisma.SelectSubset<T, CaisseDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends CaisseUpdateManyArgs>(args: Prisma.SelectSubset<T, CaisseUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends CaisseUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, CaisseUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends CaisseUpsertArgs>(args: Prisma.SelectSubset<T, CaisseUpsertArgs<ExtArgs>>): Prisma.Prisma__CaisseClient<runtime.Types.Result.GetResult<Prisma.$CaissePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends CaisseCountArgs>(args?: Prisma.Subset<T, CaisseCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], CaisseCountAggregateOutputType> : number>;
    aggregate<T extends CaisseAggregateArgs>(args: Prisma.Subset<T, CaisseAggregateArgs>): Prisma.PrismaPromise<GetCaisseAggregateType<T>>;
    groupBy<T extends CaisseGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: CaisseGroupByArgs['orderBy'];
    } : {
        orderBy?: CaisseGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, CaisseGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCaisseGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: CaisseFieldRefs;
}
export interface Prisma__CaisseClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface CaisseFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Caisse", 'String'>;
    readonly ReglementUUID: Prisma.FieldRef<"Caisse", 'String'>;
    readonly DateEmission: Prisma.FieldRef<"Caisse", 'DateTime'>;
    readonly Description: Prisma.FieldRef<"Caisse", 'String'>;
    readonly MontantHT: Prisma.FieldRef<"Caisse", 'Decimal'>;
    readonly MontantTVA: Prisma.FieldRef<"Caisse", 'Decimal'>;
    readonly MontantTTC: Prisma.FieldRef<"Caisse", 'Decimal'>;
    readonly CodeImputation: Prisma.FieldRef<"Caisse", 'String'>;
    readonly Recette: Prisma.FieldRef<"Caisse", 'Boolean'>;
    readonly DateCloture: Prisma.FieldRef<"Caisse", 'DateTime'>;
    readonly Verifie: Prisma.FieldRef<"Caisse", 'Boolean'>;
    readonly Checksum: Prisma.FieldRef<"Caisse", 'String'>;
    readonly PieceNumero: Prisma.FieldRef<"Caisse", 'String'>;
    readonly CotisationSociale: Prisma.FieldRef<"Caisse", 'Boolean'>;
    readonly TypePaiement: Prisma.FieldRef<"Caisse", 'String'>;
    readonly NumeroCheque: Prisma.FieldRef<"Caisse", 'String'>;
}
export type CaisseFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where: Prisma.CaisseWhereUniqueInput;
};
export type CaisseFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where: Prisma.CaisseWhereUniqueInput;
};
export type CaisseFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where?: Prisma.CaisseWhereInput;
    orderBy?: Prisma.CaisseOrderByWithRelationInput | Prisma.CaisseOrderByWithRelationInput[];
    cursor?: Prisma.CaisseWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CaisseScalarFieldEnum | Prisma.CaisseScalarFieldEnum[];
};
export type CaisseFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where?: Prisma.CaisseWhereInput;
    orderBy?: Prisma.CaisseOrderByWithRelationInput | Prisma.CaisseOrderByWithRelationInput[];
    cursor?: Prisma.CaisseWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CaisseScalarFieldEnum | Prisma.CaisseScalarFieldEnum[];
};
export type CaisseFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where?: Prisma.CaisseWhereInput;
    orderBy?: Prisma.CaisseOrderByWithRelationInput | Prisma.CaisseOrderByWithRelationInput[];
    cursor?: Prisma.CaisseWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CaisseScalarFieldEnum | Prisma.CaisseScalarFieldEnum[];
};
export type CaisseCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CaisseCreateInput, Prisma.CaisseUncheckedCreateInput>;
};
export type CaisseCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.CaisseCreateManyInput | Prisma.CaisseCreateManyInput[];
    skipDuplicates?: boolean;
};
export type CaisseCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    data: Prisma.CaisseCreateManyInput | Prisma.CaisseCreateManyInput[];
    skipDuplicates?: boolean;
};
export type CaisseUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CaisseUpdateInput, Prisma.CaisseUncheckedUpdateInput>;
    where: Prisma.CaisseWhereUniqueInput;
};
export type CaisseUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.CaisseUpdateManyMutationInput, Prisma.CaisseUncheckedUpdateManyInput>;
    where?: Prisma.CaisseWhereInput;
    limit?: number;
};
export type CaisseUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CaisseUpdateManyMutationInput, Prisma.CaisseUncheckedUpdateManyInput>;
    where?: Prisma.CaisseWhereInput;
    limit?: number;
};
export type CaisseUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where: Prisma.CaisseWhereUniqueInput;
    create: Prisma.XOR<Prisma.CaisseCreateInput, Prisma.CaisseUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.CaisseUpdateInput, Prisma.CaisseUncheckedUpdateInput>;
};
export type CaisseDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
    where: Prisma.CaisseWhereUniqueInput;
};
export type CaisseDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CaisseWhereInput;
    limit?: number;
};
export type CaisseDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CaisseSelect<ExtArgs> | null;
    omit?: Prisma.CaisseOmit<ExtArgs> | null;
};
