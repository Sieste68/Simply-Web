import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ActivitesModel = runtime.Types.Result.DefaultSelection<Prisma.$ActivitesPayload>;
export type AggregateActivites = {
    _count: ActivitesCountAggregateOutputType | null;
    _avg: ActivitesAvgAggregateOutputType | null;
    _sum: ActivitesSumAggregateOutputType | null;
    _min: ActivitesMinAggregateOutputType | null;
    _max: ActivitesMaxAggregateOutputType | null;
};
export type ActivitesAvgAggregateOutputType = {
    Tarif: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
    Duree: number | null;
};
export type ActivitesSumAggregateOutputType = {
    Tarif: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
    Duree: number | null;
};
export type ActivitesMinAggregateOutputType = {
    PK_UUID: string | null;
    Code: string | null;
    Description: string | null;
    Tarif: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
    Prestation: boolean | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    Duree: number | null;
};
export type ActivitesMaxAggregateOutputType = {
    PK_UUID: string | null;
    Code: string | null;
    Description: string | null;
    Tarif: runtime.Decimal | null;
    TauxTVA: runtime.Decimal | null;
    Prestation: boolean | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    Duree: number | null;
};
export type ActivitesCountAggregateOutputType = {
    PK_UUID: number;
    Code: number;
    Description: number;
    Tarif: number;
    TauxTVA: number;
    Prestation: number;
    DateDebut: number;
    DateFin: number;
    Duree: number;
    _all: number;
};
export type ActivitesAvgAggregateInputType = {
    Tarif?: true;
    TauxTVA?: true;
    Duree?: true;
};
export type ActivitesSumAggregateInputType = {
    Tarif?: true;
    TauxTVA?: true;
    Duree?: true;
};
export type ActivitesMinAggregateInputType = {
    PK_UUID?: true;
    Code?: true;
    Description?: true;
    Tarif?: true;
    TauxTVA?: true;
    Prestation?: true;
    DateDebut?: true;
    DateFin?: true;
    Duree?: true;
};
export type ActivitesMaxAggregateInputType = {
    PK_UUID?: true;
    Code?: true;
    Description?: true;
    Tarif?: true;
    TauxTVA?: true;
    Prestation?: true;
    DateDebut?: true;
    DateFin?: true;
    Duree?: true;
};
export type ActivitesCountAggregateInputType = {
    PK_UUID?: true;
    Code?: true;
    Description?: true;
    Tarif?: true;
    TauxTVA?: true;
    Prestation?: true;
    DateDebut?: true;
    DateFin?: true;
    Duree?: true;
    _all?: true;
};
export type ActivitesAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ActivitesWhereInput;
    orderBy?: Prisma.ActivitesOrderByWithRelationInput | Prisma.ActivitesOrderByWithRelationInput[];
    cursor?: Prisma.ActivitesWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ActivitesCountAggregateInputType;
    _avg?: ActivitesAvgAggregateInputType;
    _sum?: ActivitesSumAggregateInputType;
    _min?: ActivitesMinAggregateInputType;
    _max?: ActivitesMaxAggregateInputType;
};
export type GetActivitesAggregateType<T extends ActivitesAggregateArgs> = {
    [P in keyof T & keyof AggregateActivites]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateActivites[P]> : Prisma.GetScalarType<T[P], AggregateActivites[P]>;
};
export type ActivitesGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ActivitesWhereInput;
    orderBy?: Prisma.ActivitesOrderByWithAggregationInput | Prisma.ActivitesOrderByWithAggregationInput[];
    by: Prisma.ActivitesScalarFieldEnum[] | Prisma.ActivitesScalarFieldEnum;
    having?: Prisma.ActivitesScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ActivitesCountAggregateInputType | true;
    _avg?: ActivitesAvgAggregateInputType;
    _sum?: ActivitesSumAggregateInputType;
    _min?: ActivitesMinAggregateInputType;
    _max?: ActivitesMaxAggregateInputType;
};
export type ActivitesGroupByOutputType = {
    PK_UUID: string;
    Code: string;
    Description: string;
    Tarif: runtime.Decimal;
    TauxTVA: runtime.Decimal;
    Prestation: boolean;
    DateDebut: Date | null;
    DateFin: Date | null;
    Duree: number;
    _count: ActivitesCountAggregateOutputType | null;
    _avg: ActivitesAvgAggregateOutputType | null;
    _sum: ActivitesSumAggregateOutputType | null;
    _min: ActivitesMinAggregateOutputType | null;
    _max: ActivitesMaxAggregateOutputType | null;
};
export type GetActivitesGroupByPayload<T extends ActivitesGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ActivitesGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ActivitesGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ActivitesGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ActivitesGroupByOutputType[P]>;
}>>;
export type ActivitesWhereInput = {
    AND?: Prisma.ActivitesWhereInput | Prisma.ActivitesWhereInput[];
    OR?: Prisma.ActivitesWhereInput[];
    NOT?: Prisma.ActivitesWhereInput | Prisma.ActivitesWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Activites"> | string;
    Code?: Prisma.StringFilter<"Activites"> | string;
    Description?: Prisma.StringFilter<"Activites"> | string;
    Tarif?: Prisma.DecimalFilter<"Activites"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"Activites"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFilter<"Activites"> | boolean;
    DateDebut?: Prisma.DateTimeNullableFilter<"Activites"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableFilter<"Activites"> | Date | string | null;
    Duree?: Prisma.IntFilter<"Activites"> | number;
    allParticipations?: Prisma.ParticipationsListRelationFilter;
};
export type ActivitesOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Code?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Prestation?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateFin?: Prisma.SortOrderInput | Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
    allParticipations?: Prisma.ParticipationsOrderByRelationAggregateInput;
};
export type ActivitesWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    Code?: string;
    AND?: Prisma.ActivitesWhereInput | Prisma.ActivitesWhereInput[];
    OR?: Prisma.ActivitesWhereInput[];
    NOT?: Prisma.ActivitesWhereInput | Prisma.ActivitesWhereInput[];
    Description?: Prisma.StringFilter<"Activites"> | string;
    Tarif?: Prisma.DecimalFilter<"Activites"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFilter<"Activites"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFilter<"Activites"> | boolean;
    DateDebut?: Prisma.DateTimeNullableFilter<"Activites"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableFilter<"Activites"> | Date | string | null;
    Duree?: Prisma.IntFilter<"Activites"> | number;
    allParticipations?: Prisma.ParticipationsListRelationFilter;
}, "PK_UUID" | "Code">;
export type ActivitesOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Code?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Prestation?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateFin?: Prisma.SortOrderInput | Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
    _count?: Prisma.ActivitesCountOrderByAggregateInput;
    _avg?: Prisma.ActivitesAvgOrderByAggregateInput;
    _max?: Prisma.ActivitesMaxOrderByAggregateInput;
    _min?: Prisma.ActivitesMinOrderByAggregateInput;
    _sum?: Prisma.ActivitesSumOrderByAggregateInput;
};
export type ActivitesScalarWhereWithAggregatesInput = {
    AND?: Prisma.ActivitesScalarWhereWithAggregatesInput | Prisma.ActivitesScalarWhereWithAggregatesInput[];
    OR?: Prisma.ActivitesScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ActivitesScalarWhereWithAggregatesInput | Prisma.ActivitesScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Activites"> | string;
    Code?: Prisma.StringWithAggregatesFilter<"Activites"> | string;
    Description?: Prisma.StringWithAggregatesFilter<"Activites"> | string;
    Tarif?: Prisma.DecimalWithAggregatesFilter<"Activites"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalWithAggregatesFilter<"Activites"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolWithAggregatesFilter<"Activites"> | boolean;
    DateDebut?: Prisma.DateTimeNullableWithAggregatesFilter<"Activites"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableWithAggregatesFilter<"Activites"> | Date | string | null;
    Duree?: Prisma.IntWithAggregatesFilter<"Activites"> | number;
};
export type ActivitesCreateInput = {
    PK_UUID: string;
    Code?: string;
    Description?: string;
    Tarif?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: boolean;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Duree?: number;
    allParticipations?: Prisma.ParticipationsCreateNestedManyWithoutOneActiviteInput;
};
export type ActivitesUncheckedCreateInput = {
    PK_UUID: string;
    Code?: string;
    Description?: string;
    Tarif?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: boolean;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Duree?: number;
    allParticipations?: Prisma.ParticipationsUncheckedCreateNestedManyWithoutOneActiviteInput;
};
export type ActivitesUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Code?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Tarif?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Duree?: Prisma.IntFieldUpdateOperationsInput | number;
    allParticipations?: Prisma.ParticipationsUpdateManyWithoutOneActiviteNestedInput;
};
export type ActivitesUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Code?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Tarif?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Duree?: Prisma.IntFieldUpdateOperationsInput | number;
    allParticipations?: Prisma.ParticipationsUncheckedUpdateManyWithoutOneActiviteNestedInput;
};
export type ActivitesCreateManyInput = {
    PK_UUID: string;
    Code?: string;
    Description?: string;
    Tarif?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: boolean;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Duree?: number;
};
export type ActivitesUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Code?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Tarif?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Duree?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ActivitesUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Code?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Tarif?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Duree?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ActivitesNullableScalarRelationFilter = {
    is?: Prisma.ActivitesWhereInput | null;
    isNot?: Prisma.ActivitesWhereInput | null;
};
export type ActivitesCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Code?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Prestation?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
};
export type ActivitesAvgOrderByAggregateInput = {
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
};
export type ActivitesMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Code?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Prestation?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
};
export type ActivitesMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Code?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Prestation?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
};
export type ActivitesSumOrderByAggregateInput = {
    Tarif?: Prisma.SortOrder;
    TauxTVA?: Prisma.SortOrder;
    Duree?: Prisma.SortOrder;
};
export type ActivitesCreateNestedOneWithoutAllParticipationsInput = {
    create?: Prisma.XOR<Prisma.ActivitesCreateWithoutAllParticipationsInput, Prisma.ActivitesUncheckedCreateWithoutAllParticipationsInput>;
    connectOrCreate?: Prisma.ActivitesCreateOrConnectWithoutAllParticipationsInput;
    connect?: Prisma.ActivitesWhereUniqueInput;
};
export type ActivitesUpdateOneWithoutAllParticipationsNestedInput = {
    create?: Prisma.XOR<Prisma.ActivitesCreateWithoutAllParticipationsInput, Prisma.ActivitesUncheckedCreateWithoutAllParticipationsInput>;
    connectOrCreate?: Prisma.ActivitesCreateOrConnectWithoutAllParticipationsInput;
    upsert?: Prisma.ActivitesUpsertWithoutAllParticipationsInput;
    disconnect?: Prisma.ActivitesWhereInput | boolean;
    delete?: Prisma.ActivitesWhereInput | boolean;
    connect?: Prisma.ActivitesWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ActivitesUpdateToOneWithWhereWithoutAllParticipationsInput, Prisma.ActivitesUpdateWithoutAllParticipationsInput>, Prisma.ActivitesUncheckedUpdateWithoutAllParticipationsInput>;
};
export type DecimalFieldUpdateOperationsInput = {
    set?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    increment?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    decrement?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    multiply?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    divide?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type ActivitesCreateWithoutAllParticipationsInput = {
    PK_UUID: string;
    Code?: string;
    Description?: string;
    Tarif?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: boolean;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Duree?: number;
};
export type ActivitesUncheckedCreateWithoutAllParticipationsInput = {
    PK_UUID: string;
    Code?: string;
    Description?: string;
    Tarif?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: boolean;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Duree?: number;
};
export type ActivitesCreateOrConnectWithoutAllParticipationsInput = {
    where: Prisma.ActivitesWhereUniqueInput;
    create: Prisma.XOR<Prisma.ActivitesCreateWithoutAllParticipationsInput, Prisma.ActivitesUncheckedCreateWithoutAllParticipationsInput>;
};
export type ActivitesUpsertWithoutAllParticipationsInput = {
    update: Prisma.XOR<Prisma.ActivitesUpdateWithoutAllParticipationsInput, Prisma.ActivitesUncheckedUpdateWithoutAllParticipationsInput>;
    create: Prisma.XOR<Prisma.ActivitesCreateWithoutAllParticipationsInput, Prisma.ActivitesUncheckedCreateWithoutAllParticipationsInput>;
    where?: Prisma.ActivitesWhereInput;
};
export type ActivitesUpdateToOneWithWhereWithoutAllParticipationsInput = {
    where?: Prisma.ActivitesWhereInput;
    data: Prisma.XOR<Prisma.ActivitesUpdateWithoutAllParticipationsInput, Prisma.ActivitesUncheckedUpdateWithoutAllParticipationsInput>;
};
export type ActivitesUpdateWithoutAllParticipationsInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Code?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Tarif?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Duree?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ActivitesUncheckedUpdateWithoutAllParticipationsInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Code?: Prisma.StringFieldUpdateOperationsInput | string;
    Description?: Prisma.StringFieldUpdateOperationsInput | string;
    Tarif?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    TauxTVA?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    Prestation?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Duree?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ActivitesCountOutputType = {
    allParticipations: number;
};
export type ActivitesCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allParticipations?: boolean | ActivitesCountOutputTypeCountAllParticipationsArgs;
};
export type ActivitesCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesCountOutputTypeSelect<ExtArgs> | null;
};
export type ActivitesCountOutputTypeCountAllParticipationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ParticipationsWhereInput;
};
export type ActivitesSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Code?: boolean;
    Description?: boolean;
    Tarif?: boolean;
    TauxTVA?: boolean;
    Prestation?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Duree?: boolean;
    allParticipations?: boolean | Prisma.Activites$allParticipationsArgs<ExtArgs>;
    _count?: boolean | Prisma.ActivitesCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["activites"]>;
export type ActivitesSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Code?: boolean;
    Description?: boolean;
    Tarif?: boolean;
    TauxTVA?: boolean;
    Prestation?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Duree?: boolean;
}, ExtArgs["result"]["activites"]>;
export type ActivitesSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Code?: boolean;
    Description?: boolean;
    Tarif?: boolean;
    TauxTVA?: boolean;
    Prestation?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Duree?: boolean;
}, ExtArgs["result"]["activites"]>;
export type ActivitesSelectScalar = {
    PK_UUID?: boolean;
    Code?: boolean;
    Description?: boolean;
    Tarif?: boolean;
    TauxTVA?: boolean;
    Prestation?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Duree?: boolean;
};
export type ActivitesOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Code" | "Description" | "Tarif" | "TauxTVA" | "Prestation" | "DateDebut" | "DateFin" | "Duree", ExtArgs["result"]["activites"]>;
export type ActivitesInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allParticipations?: boolean | Prisma.Activites$allParticipationsArgs<ExtArgs>;
    _count?: boolean | Prisma.ActivitesCountOutputTypeDefaultArgs<ExtArgs>;
};
export type ActivitesIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type ActivitesIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $ActivitesPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Activites";
    objects: {
        allParticipations: Prisma.$ParticipationsPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Code: string;
        Description: string;
        Tarif: runtime.Decimal;
        TauxTVA: runtime.Decimal;
        Prestation: boolean;
        DateDebut: Date | null;
        DateFin: Date | null;
        Duree: number;
    }, ExtArgs["result"]["activites"]>;
    composites: {};
};
export type ActivitesGetPayload<S extends boolean | null | undefined | ActivitesDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ActivitesPayload, S>;
export type ActivitesCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ActivitesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ActivitesCountAggregateInputType | true;
};
export interface ActivitesDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Activites'];
        meta: {
            name: 'Activites';
        };
    };
    findUnique<T extends ActivitesFindUniqueArgs>(args: Prisma.SelectSubset<T, ActivitesFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ActivitesFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ActivitesFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ActivitesFindFirstArgs>(args?: Prisma.SelectSubset<T, ActivitesFindFirstArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ActivitesFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ActivitesFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ActivitesFindManyArgs>(args?: Prisma.SelectSubset<T, ActivitesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ActivitesCreateArgs>(args: Prisma.SelectSubset<T, ActivitesCreateArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ActivitesCreateManyArgs>(args?: Prisma.SelectSubset<T, ActivitesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ActivitesCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ActivitesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ActivitesDeleteArgs>(args: Prisma.SelectSubset<T, ActivitesDeleteArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ActivitesUpdateArgs>(args: Prisma.SelectSubset<T, ActivitesUpdateArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ActivitesDeleteManyArgs>(args?: Prisma.SelectSubset<T, ActivitesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ActivitesUpdateManyArgs>(args: Prisma.SelectSubset<T, ActivitesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ActivitesUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ActivitesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ActivitesUpsertArgs>(args: Prisma.SelectSubset<T, ActivitesUpsertArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ActivitesCountArgs>(args?: Prisma.Subset<T, ActivitesCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ActivitesCountAggregateOutputType> : number>;
    aggregate<T extends ActivitesAggregateArgs>(args: Prisma.Subset<T, ActivitesAggregateArgs>): Prisma.PrismaPromise<GetActivitesAggregateType<T>>;
    groupBy<T extends ActivitesGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ActivitesGroupByArgs['orderBy'];
    } : {
        orderBy?: ActivitesGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ActivitesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetActivitesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ActivitesFieldRefs;
}
export interface Prisma__ActivitesClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    allParticipations<T extends Prisma.Activites$allParticipationsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Activites$allParticipationsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ActivitesFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Activites", 'String'>;
    readonly Code: Prisma.FieldRef<"Activites", 'String'>;
    readonly Description: Prisma.FieldRef<"Activites", 'String'>;
    readonly Tarif: Prisma.FieldRef<"Activites", 'Decimal'>;
    readonly TauxTVA: Prisma.FieldRef<"Activites", 'Decimal'>;
    readonly Prestation: Prisma.FieldRef<"Activites", 'Boolean'>;
    readonly DateDebut: Prisma.FieldRef<"Activites", 'DateTime'>;
    readonly DateFin: Prisma.FieldRef<"Activites", 'DateTime'>;
    readonly Duree: Prisma.FieldRef<"Activites", 'Int'>;
}
export type ActivitesFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where: Prisma.ActivitesWhereUniqueInput;
};
export type ActivitesFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where: Prisma.ActivitesWhereUniqueInput;
};
export type ActivitesFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where?: Prisma.ActivitesWhereInput;
    orderBy?: Prisma.ActivitesOrderByWithRelationInput | Prisma.ActivitesOrderByWithRelationInput[];
    cursor?: Prisma.ActivitesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ActivitesScalarFieldEnum | Prisma.ActivitesScalarFieldEnum[];
};
export type ActivitesFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where?: Prisma.ActivitesWhereInput;
    orderBy?: Prisma.ActivitesOrderByWithRelationInput | Prisma.ActivitesOrderByWithRelationInput[];
    cursor?: Prisma.ActivitesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ActivitesScalarFieldEnum | Prisma.ActivitesScalarFieldEnum[];
};
export type ActivitesFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where?: Prisma.ActivitesWhereInput;
    orderBy?: Prisma.ActivitesOrderByWithRelationInput | Prisma.ActivitesOrderByWithRelationInput[];
    cursor?: Prisma.ActivitesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ActivitesScalarFieldEnum | Prisma.ActivitesScalarFieldEnum[];
};
export type ActivitesCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ActivitesCreateInput, Prisma.ActivitesUncheckedCreateInput>;
};
export type ActivitesCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ActivitesCreateManyInput | Prisma.ActivitesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ActivitesCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    data: Prisma.ActivitesCreateManyInput | Prisma.ActivitesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ActivitesUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ActivitesUpdateInput, Prisma.ActivitesUncheckedUpdateInput>;
    where: Prisma.ActivitesWhereUniqueInput;
};
export type ActivitesUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ActivitesUpdateManyMutationInput, Prisma.ActivitesUncheckedUpdateManyInput>;
    where?: Prisma.ActivitesWhereInput;
    limit?: number;
};
export type ActivitesUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ActivitesUpdateManyMutationInput, Prisma.ActivitesUncheckedUpdateManyInput>;
    where?: Prisma.ActivitesWhereInput;
    limit?: number;
};
export type ActivitesUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where: Prisma.ActivitesWhereUniqueInput;
    create: Prisma.XOR<Prisma.ActivitesCreateInput, Prisma.ActivitesUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ActivitesUpdateInput, Prisma.ActivitesUncheckedUpdateInput>;
};
export type ActivitesDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where: Prisma.ActivitesWhereUniqueInput;
};
export type ActivitesDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ActivitesWhereInput;
    limit?: number;
};
export type Activites$allParticipationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where?: Prisma.ParticipationsWhereInput;
    orderBy?: Prisma.ParticipationsOrderByWithRelationInput | Prisma.ParticipationsOrderByWithRelationInput[];
    cursor?: Prisma.ParticipationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ParticipationsScalarFieldEnum | Prisma.ParticipationsScalarFieldEnum[];
};
export type ActivitesDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
};
