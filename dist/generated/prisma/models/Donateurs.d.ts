import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type DonateursModel = runtime.Types.Result.DefaultSelection<Prisma.$DonateursPayload>;
export type AggregateDonateurs = {
    _count: DonateursCountAggregateOutputType | null;
    _avg: DonateursAvgAggregateOutputType | null;
    _sum: DonateursSumAggregateOutputType | null;
    _min: DonateursMinAggregateOutputType | null;
    _max: DonateursMaxAggregateOutputType | null;
};
export type DonateursAvgAggregateOutputType = {
    Montant: runtime.Decimal | null;
};
export type DonateursSumAggregateOutputType = {
    Montant: runtime.Decimal | null;
};
export type DonateursMinAggregateOutputType = {
    PK_UUID: string | null;
    Civilite: string | null;
    Nom: string | null;
    Prenom: string | null;
    DateDuDon: Date | null;
    Montant: runtime.Decimal | null;
    ImpressionCERFA: Date | null;
    Checksum: string | null;
    ID_Don: string | null;
};
export type DonateursMaxAggregateOutputType = {
    PK_UUID: string | null;
    Civilite: string | null;
    Nom: string | null;
    Prenom: string | null;
    DateDuDon: Date | null;
    Montant: runtime.Decimal | null;
    ImpressionCERFA: Date | null;
    Checksum: string | null;
    ID_Don: string | null;
};
export type DonateursCountAggregateOutputType = {
    PK_UUID: number;
    Civilite: number;
    Nom: number;
    Prenom: number;
    DateDuDon: number;
    Montant: number;
    ImpressionCERFA: number;
    cerfaDon: number;
    Checksum: number;
    ID_Don: number;
    _all: number;
};
export type DonateursAvgAggregateInputType = {
    Montant?: true;
};
export type DonateursSumAggregateInputType = {
    Montant?: true;
};
export type DonateursMinAggregateInputType = {
    PK_UUID?: true;
    Civilite?: true;
    Nom?: true;
    Prenom?: true;
    DateDuDon?: true;
    Montant?: true;
    ImpressionCERFA?: true;
    Checksum?: true;
    ID_Don?: true;
};
export type DonateursMaxAggregateInputType = {
    PK_UUID?: true;
    Civilite?: true;
    Nom?: true;
    Prenom?: true;
    DateDuDon?: true;
    Montant?: true;
    ImpressionCERFA?: true;
    Checksum?: true;
    ID_Don?: true;
};
export type DonateursCountAggregateInputType = {
    PK_UUID?: true;
    Civilite?: true;
    Nom?: true;
    Prenom?: true;
    DateDuDon?: true;
    Montant?: true;
    ImpressionCERFA?: true;
    cerfaDon?: true;
    Checksum?: true;
    ID_Don?: true;
    _all?: true;
};
export type DonateursAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DonateursWhereInput;
    orderBy?: Prisma.DonateursOrderByWithRelationInput | Prisma.DonateursOrderByWithRelationInput[];
    cursor?: Prisma.DonateursWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | DonateursCountAggregateInputType;
    _avg?: DonateursAvgAggregateInputType;
    _sum?: DonateursSumAggregateInputType;
    _min?: DonateursMinAggregateInputType;
    _max?: DonateursMaxAggregateInputType;
};
export type GetDonateursAggregateType<T extends DonateursAggregateArgs> = {
    [P in keyof T & keyof AggregateDonateurs]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateDonateurs[P]> : Prisma.GetScalarType<T[P], AggregateDonateurs[P]>;
};
export type DonateursGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DonateursWhereInput;
    orderBy?: Prisma.DonateursOrderByWithAggregationInput | Prisma.DonateursOrderByWithAggregationInput[];
    by: Prisma.DonateursScalarFieldEnum[] | Prisma.DonateursScalarFieldEnum;
    having?: Prisma.DonateursScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: DonateursCountAggregateInputType | true;
    _avg?: DonateursAvgAggregateInputType;
    _sum?: DonateursSumAggregateInputType;
    _min?: DonateursMinAggregateInputType;
    _max?: DonateursMaxAggregateInputType;
};
export type DonateursGroupByOutputType = {
    PK_UUID: string;
    Civilite: string;
    Nom: string;
    Prenom: string;
    DateDuDon: Date | null;
    Montant: runtime.Decimal;
    ImpressionCERFA: Date | null;
    cerfaDon: runtime.JsonValue | null;
    Checksum: string;
    ID_Don: string;
    _count: DonateursCountAggregateOutputType | null;
    _avg: DonateursAvgAggregateOutputType | null;
    _sum: DonateursSumAggregateOutputType | null;
    _min: DonateursMinAggregateOutputType | null;
    _max: DonateursMaxAggregateOutputType | null;
};
export type GetDonateursGroupByPayload<T extends DonateursGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<DonateursGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof DonateursGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], DonateursGroupByOutputType[P]> : Prisma.GetScalarType<T[P], DonateursGroupByOutputType[P]>;
}>>;
export type DonateursWhereInput = {
    AND?: Prisma.DonateursWhereInput | Prisma.DonateursWhereInput[];
    OR?: Prisma.DonateursWhereInput[];
    NOT?: Prisma.DonateursWhereInput | Prisma.DonateursWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Donateurs"> | string;
    Civilite?: Prisma.StringFilter<"Donateurs"> | string;
    Nom?: Prisma.StringFilter<"Donateurs"> | string;
    Prenom?: Prisma.StringFilter<"Donateurs"> | string;
    DateDuDon?: Prisma.DateTimeNullableFilter<"Donateurs"> | Date | string | null;
    Montant?: Prisma.DecimalFilter<"Donateurs"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.DateTimeNullableFilter<"Donateurs"> | Date | string | null;
    cerfaDon?: Prisma.JsonNullableFilter<"Donateurs">;
    Checksum?: Prisma.StringFilter<"Donateurs"> | string;
    ID_Don?: Prisma.StringFilter<"Donateurs"> | string;
};
export type DonateursOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    DateDuDon?: Prisma.SortOrderInput | Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    ImpressionCERFA?: Prisma.SortOrderInput | Prisma.SortOrder;
    cerfaDon?: Prisma.SortOrderInput | Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    ID_Don?: Prisma.SortOrder;
};
export type DonateursWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.DonateursWhereInput | Prisma.DonateursWhereInput[];
    OR?: Prisma.DonateursWhereInput[];
    NOT?: Prisma.DonateursWhereInput | Prisma.DonateursWhereInput[];
    Civilite?: Prisma.StringFilter<"Donateurs"> | string;
    Nom?: Prisma.StringFilter<"Donateurs"> | string;
    Prenom?: Prisma.StringFilter<"Donateurs"> | string;
    DateDuDon?: Prisma.DateTimeNullableFilter<"Donateurs"> | Date | string | null;
    Montant?: Prisma.DecimalFilter<"Donateurs"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.DateTimeNullableFilter<"Donateurs"> | Date | string | null;
    cerfaDon?: Prisma.JsonNullableFilter<"Donateurs">;
    Checksum?: Prisma.StringFilter<"Donateurs"> | string;
    ID_Don?: Prisma.StringFilter<"Donateurs"> | string;
}, "PK_UUID">;
export type DonateursOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    DateDuDon?: Prisma.SortOrderInput | Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    ImpressionCERFA?: Prisma.SortOrderInput | Prisma.SortOrder;
    cerfaDon?: Prisma.SortOrderInput | Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    ID_Don?: Prisma.SortOrder;
    _count?: Prisma.DonateursCountOrderByAggregateInput;
    _avg?: Prisma.DonateursAvgOrderByAggregateInput;
    _max?: Prisma.DonateursMaxOrderByAggregateInput;
    _min?: Prisma.DonateursMinOrderByAggregateInput;
    _sum?: Prisma.DonateursSumOrderByAggregateInput;
};
export type DonateursScalarWhereWithAggregatesInput = {
    AND?: Prisma.DonateursScalarWhereWithAggregatesInput | Prisma.DonateursScalarWhereWithAggregatesInput[];
    OR?: Prisma.DonateursScalarWhereWithAggregatesInput[];
    NOT?: Prisma.DonateursScalarWhereWithAggregatesInput | Prisma.DonateursScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Donateurs"> | string;
    Civilite?: Prisma.StringWithAggregatesFilter<"Donateurs"> | string;
    Nom?: Prisma.StringWithAggregatesFilter<"Donateurs"> | string;
    Prenom?: Prisma.StringWithAggregatesFilter<"Donateurs"> | string;
    DateDuDon?: Prisma.DateTimeNullableWithAggregatesFilter<"Donateurs"> | Date | string | null;
    Montant?: Prisma.DecimalWithAggregatesFilter<"Donateurs"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.DateTimeNullableWithAggregatesFilter<"Donateurs"> | Date | string | null;
    cerfaDon?: Prisma.JsonNullableWithAggregatesFilter<"Donateurs">;
    Checksum?: Prisma.StringWithAggregatesFilter<"Donateurs"> | string;
    ID_Don?: Prisma.StringWithAggregatesFilter<"Donateurs"> | string;
};
export type DonateursCreateInput = {
    PK_UUID: string;
    Civilite?: string;
    Nom?: string;
    Prenom?: string;
    DateDuDon?: Date | string | null;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: string;
    ID_Don?: string;
};
export type DonateursUncheckedCreateInput = {
    PK_UUID: string;
    Civilite?: string;
    Nom?: string;
    Prenom?: string;
    DateDuDon?: Date | string | null;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: string;
    ID_Don?: string;
};
export type DonateursUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDuDon?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    ID_Don?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DonateursUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDuDon?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    ID_Don?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DonateursCreateManyInput = {
    PK_UUID: string;
    Civilite?: string;
    Nom?: string;
    Prenom?: string;
    DateDuDon?: Date | string | null;
    Montant?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: string;
    ID_Don?: string;
};
export type DonateursUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDuDon?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    ID_Don?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DonateursUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDuDon?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Montant?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    ImpressionCERFA?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    cerfaDon?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    Checksum?: Prisma.StringFieldUpdateOperationsInput | string;
    ID_Don?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type DonateursCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    DateDuDon?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    ImpressionCERFA?: Prisma.SortOrder;
    cerfaDon?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    ID_Don?: Prisma.SortOrder;
};
export type DonateursAvgOrderByAggregateInput = {
    Montant?: Prisma.SortOrder;
};
export type DonateursMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    DateDuDon?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    ImpressionCERFA?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    ID_Don?: Prisma.SortOrder;
};
export type DonateursMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    DateDuDon?: Prisma.SortOrder;
    Montant?: Prisma.SortOrder;
    ImpressionCERFA?: Prisma.SortOrder;
    Checksum?: Prisma.SortOrder;
    ID_Don?: Prisma.SortOrder;
};
export type DonateursSumOrderByAggregateInput = {
    Montant?: Prisma.SortOrder;
};
export type DonateursSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    DateDuDon?: boolean;
    Montant?: boolean;
    ImpressionCERFA?: boolean;
    cerfaDon?: boolean;
    Checksum?: boolean;
    ID_Don?: boolean;
}, ExtArgs["result"]["donateurs"]>;
export type DonateursSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    DateDuDon?: boolean;
    Montant?: boolean;
    ImpressionCERFA?: boolean;
    cerfaDon?: boolean;
    Checksum?: boolean;
    ID_Don?: boolean;
}, ExtArgs["result"]["donateurs"]>;
export type DonateursSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    DateDuDon?: boolean;
    Montant?: boolean;
    ImpressionCERFA?: boolean;
    cerfaDon?: boolean;
    Checksum?: boolean;
    ID_Don?: boolean;
}, ExtArgs["result"]["donateurs"]>;
export type DonateursSelectScalar = {
    PK_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    DateDuDon?: boolean;
    Montant?: boolean;
    ImpressionCERFA?: boolean;
    cerfaDon?: boolean;
    Checksum?: boolean;
    ID_Don?: boolean;
};
export type DonateursOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Civilite" | "Nom" | "Prenom" | "DateDuDon" | "Montant" | "ImpressionCERFA" | "cerfaDon" | "Checksum" | "ID_Don", ExtArgs["result"]["donateurs"]>;
export type $DonateursPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Donateurs";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Civilite: string;
        Nom: string;
        Prenom: string;
        DateDuDon: Date | null;
        Montant: runtime.Decimal;
        ImpressionCERFA: Date | null;
        cerfaDon: runtime.JsonValue | null;
        Checksum: string;
        ID_Don: string;
    }, ExtArgs["result"]["donateurs"]>;
    composites: {};
};
export type DonateursGetPayload<S extends boolean | null | undefined | DonateursDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$DonateursPayload, S>;
export type DonateursCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<DonateursFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: DonateursCountAggregateInputType | true;
};
export interface DonateursDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Donateurs'];
        meta: {
            name: 'Donateurs';
        };
    };
    findUnique<T extends DonateursFindUniqueArgs>(args: Prisma.SelectSubset<T, DonateursFindUniqueArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends DonateursFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, DonateursFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends DonateursFindFirstArgs>(args?: Prisma.SelectSubset<T, DonateursFindFirstArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends DonateursFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, DonateursFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends DonateursFindManyArgs>(args?: Prisma.SelectSubset<T, DonateursFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends DonateursCreateArgs>(args: Prisma.SelectSubset<T, DonateursCreateArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends DonateursCreateManyArgs>(args?: Prisma.SelectSubset<T, DonateursCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends DonateursCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, DonateursCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends DonateursDeleteArgs>(args: Prisma.SelectSubset<T, DonateursDeleteArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends DonateursUpdateArgs>(args: Prisma.SelectSubset<T, DonateursUpdateArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends DonateursDeleteManyArgs>(args?: Prisma.SelectSubset<T, DonateursDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends DonateursUpdateManyArgs>(args: Prisma.SelectSubset<T, DonateursUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends DonateursUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, DonateursUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends DonateursUpsertArgs>(args: Prisma.SelectSubset<T, DonateursUpsertArgs<ExtArgs>>): Prisma.Prisma__DonateursClient<runtime.Types.Result.GetResult<Prisma.$DonateursPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends DonateursCountArgs>(args?: Prisma.Subset<T, DonateursCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], DonateursCountAggregateOutputType> : number>;
    aggregate<T extends DonateursAggregateArgs>(args: Prisma.Subset<T, DonateursAggregateArgs>): Prisma.PrismaPromise<GetDonateursAggregateType<T>>;
    groupBy<T extends DonateursGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: DonateursGroupByArgs['orderBy'];
    } : {
        orderBy?: DonateursGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, DonateursGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDonateursGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: DonateursFieldRefs;
}
export interface Prisma__DonateursClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface DonateursFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Donateurs", 'String'>;
    readonly Civilite: Prisma.FieldRef<"Donateurs", 'String'>;
    readonly Nom: Prisma.FieldRef<"Donateurs", 'String'>;
    readonly Prenom: Prisma.FieldRef<"Donateurs", 'String'>;
    readonly DateDuDon: Prisma.FieldRef<"Donateurs", 'DateTime'>;
    readonly Montant: Prisma.FieldRef<"Donateurs", 'Decimal'>;
    readonly ImpressionCERFA: Prisma.FieldRef<"Donateurs", 'DateTime'>;
    readonly cerfaDon: Prisma.FieldRef<"Donateurs", 'Json'>;
    readonly Checksum: Prisma.FieldRef<"Donateurs", 'String'>;
    readonly ID_Don: Prisma.FieldRef<"Donateurs", 'String'>;
}
export type DonateursFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where: Prisma.DonateursWhereUniqueInput;
};
export type DonateursFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where: Prisma.DonateursWhereUniqueInput;
};
export type DonateursFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where?: Prisma.DonateursWhereInput;
    orderBy?: Prisma.DonateursOrderByWithRelationInput | Prisma.DonateursOrderByWithRelationInput[];
    cursor?: Prisma.DonateursWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DonateursScalarFieldEnum | Prisma.DonateursScalarFieldEnum[];
};
export type DonateursFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where?: Prisma.DonateursWhereInput;
    orderBy?: Prisma.DonateursOrderByWithRelationInput | Prisma.DonateursOrderByWithRelationInput[];
    cursor?: Prisma.DonateursWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DonateursScalarFieldEnum | Prisma.DonateursScalarFieldEnum[];
};
export type DonateursFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where?: Prisma.DonateursWhereInput;
    orderBy?: Prisma.DonateursOrderByWithRelationInput | Prisma.DonateursOrderByWithRelationInput[];
    cursor?: Prisma.DonateursWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DonateursScalarFieldEnum | Prisma.DonateursScalarFieldEnum[];
};
export type DonateursCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DonateursCreateInput, Prisma.DonateursUncheckedCreateInput>;
};
export type DonateursCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.DonateursCreateManyInput | Prisma.DonateursCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DonateursCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    data: Prisma.DonateursCreateManyInput | Prisma.DonateursCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DonateursUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DonateursUpdateInput, Prisma.DonateursUncheckedUpdateInput>;
    where: Prisma.DonateursWhereUniqueInput;
};
export type DonateursUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.DonateursUpdateManyMutationInput, Prisma.DonateursUncheckedUpdateManyInput>;
    where?: Prisma.DonateursWhereInput;
    limit?: number;
};
export type DonateursUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DonateursUpdateManyMutationInput, Prisma.DonateursUncheckedUpdateManyInput>;
    where?: Prisma.DonateursWhereInput;
    limit?: number;
};
export type DonateursUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where: Prisma.DonateursWhereUniqueInput;
    create: Prisma.XOR<Prisma.DonateursCreateInput, Prisma.DonateursUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.DonateursUpdateInput, Prisma.DonateursUncheckedUpdateInput>;
};
export type DonateursDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
    where: Prisma.DonateursWhereUniqueInput;
};
export type DonateursDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DonateursWhereInput;
    limit?: number;
};
export type DonateursDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DonateursSelect<ExtArgs> | null;
    omit?: Prisma.DonateursOmit<ExtArgs> | null;
};
