import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type XHistoriquesModel = runtime.Types.Result.DefaultSelection<Prisma.$XHistoriquesPayload>;
export type AggregateXHistoriques = {
    _count: XHistoriquesCountAggregateOutputType | null;
    _min: XHistoriquesMinAggregateOutputType | null;
    _max: XHistoriquesMaxAggregateOutputType | null;
};
export type XHistoriquesMinAggregateOutputType = {
    PK_UUID: string | null;
    InitialesUtilisateur: string | null;
    Histoire: string | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    Plein: boolean | null;
};
export type XHistoriquesMaxAggregateOutputType = {
    PK_UUID: string | null;
    InitialesUtilisateur: string | null;
    Histoire: string | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    Plein: boolean | null;
};
export type XHistoriquesCountAggregateOutputType = {
    PK_UUID: number;
    InitialesUtilisateur: number;
    Histoire: number;
    DateDebut: number;
    DateFin: number;
    Plein: number;
    _all: number;
};
export type XHistoriquesMinAggregateInputType = {
    PK_UUID?: true;
    InitialesUtilisateur?: true;
    Histoire?: true;
    DateDebut?: true;
    DateFin?: true;
    Plein?: true;
};
export type XHistoriquesMaxAggregateInputType = {
    PK_UUID?: true;
    InitialesUtilisateur?: true;
    Histoire?: true;
    DateDebut?: true;
    DateFin?: true;
    Plein?: true;
};
export type XHistoriquesCountAggregateInputType = {
    PK_UUID?: true;
    InitialesUtilisateur?: true;
    Histoire?: true;
    DateDebut?: true;
    DateFin?: true;
    Plein?: true;
    _all?: true;
};
export type XHistoriquesAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XHistoriquesWhereInput;
    orderBy?: Prisma.XHistoriquesOrderByWithRelationInput | Prisma.XHistoriquesOrderByWithRelationInput[];
    cursor?: Prisma.XHistoriquesWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | XHistoriquesCountAggregateInputType;
    _min?: XHistoriquesMinAggregateInputType;
    _max?: XHistoriquesMaxAggregateInputType;
};
export type GetXHistoriquesAggregateType<T extends XHistoriquesAggregateArgs> = {
    [P in keyof T & keyof AggregateXHistoriques]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateXHistoriques[P]> : Prisma.GetScalarType<T[P], AggregateXHistoriques[P]>;
};
export type XHistoriquesGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XHistoriquesWhereInput;
    orderBy?: Prisma.XHistoriquesOrderByWithAggregationInput | Prisma.XHistoriquesOrderByWithAggregationInput[];
    by: Prisma.XHistoriquesScalarFieldEnum[] | Prisma.XHistoriquesScalarFieldEnum;
    having?: Prisma.XHistoriquesScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: XHistoriquesCountAggregateInputType | true;
    _min?: XHistoriquesMinAggregateInputType;
    _max?: XHistoriquesMaxAggregateInputType;
};
export type XHistoriquesGroupByOutputType = {
    PK_UUID: string;
    InitialesUtilisateur: string;
    Histoire: string | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    Plein: boolean;
    _count: XHistoriquesCountAggregateOutputType | null;
    _min: XHistoriquesMinAggregateOutputType | null;
    _max: XHistoriquesMaxAggregateOutputType | null;
};
export type GetXHistoriquesGroupByPayload<T extends XHistoriquesGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<XHistoriquesGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof XHistoriquesGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], XHistoriquesGroupByOutputType[P]> : Prisma.GetScalarType<T[P], XHistoriquesGroupByOutputType[P]>;
}>>;
export type XHistoriquesWhereInput = {
    AND?: Prisma.XHistoriquesWhereInput | Prisma.XHistoriquesWhereInput[];
    OR?: Prisma.XHistoriquesWhereInput[];
    NOT?: Prisma.XHistoriquesWhereInput | Prisma.XHistoriquesWhereInput[];
    PK_UUID?: Prisma.StringFilter<"XHistoriques"> | string;
    InitialesUtilisateur?: Prisma.StringFilter<"XHistoriques"> | string;
    Histoire?: Prisma.StringNullableFilter<"XHistoriques"> | string | null;
    DateDebut?: Prisma.DateTimeNullableFilter<"XHistoriques"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableFilter<"XHistoriques"> | Date | string | null;
    Plein?: Prisma.BoolFilter<"XHistoriques"> | boolean;
};
export type XHistoriquesOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    InitialesUtilisateur?: Prisma.SortOrder;
    Histoire?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateDebut?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateFin?: Prisma.SortOrderInput | Prisma.SortOrder;
    Plein?: Prisma.SortOrder;
};
export type XHistoriquesWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.XHistoriquesWhereInput | Prisma.XHistoriquesWhereInput[];
    OR?: Prisma.XHistoriquesWhereInput[];
    NOT?: Prisma.XHistoriquesWhereInput | Prisma.XHistoriquesWhereInput[];
    InitialesUtilisateur?: Prisma.StringFilter<"XHistoriques"> | string;
    Histoire?: Prisma.StringNullableFilter<"XHistoriques"> | string | null;
    DateDebut?: Prisma.DateTimeNullableFilter<"XHistoriques"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableFilter<"XHistoriques"> | Date | string | null;
    Plein?: Prisma.BoolFilter<"XHistoriques"> | boolean;
}, "PK_UUID">;
export type XHistoriquesOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    InitialesUtilisateur?: Prisma.SortOrder;
    Histoire?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateDebut?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateFin?: Prisma.SortOrderInput | Prisma.SortOrder;
    Plein?: Prisma.SortOrder;
    _count?: Prisma.XHistoriquesCountOrderByAggregateInput;
    _max?: Prisma.XHistoriquesMaxOrderByAggregateInput;
    _min?: Prisma.XHistoriquesMinOrderByAggregateInput;
};
export type XHistoriquesScalarWhereWithAggregatesInput = {
    AND?: Prisma.XHistoriquesScalarWhereWithAggregatesInput | Prisma.XHistoriquesScalarWhereWithAggregatesInput[];
    OR?: Prisma.XHistoriquesScalarWhereWithAggregatesInput[];
    NOT?: Prisma.XHistoriquesScalarWhereWithAggregatesInput | Prisma.XHistoriquesScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"XHistoriques"> | string;
    InitialesUtilisateur?: Prisma.StringWithAggregatesFilter<"XHistoriques"> | string;
    Histoire?: Prisma.StringNullableWithAggregatesFilter<"XHistoriques"> | string | null;
    DateDebut?: Prisma.DateTimeNullableWithAggregatesFilter<"XHistoriques"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableWithAggregatesFilter<"XHistoriques"> | Date | string | null;
    Plein?: Prisma.BoolWithAggregatesFilter<"XHistoriques"> | boolean;
};
export type XHistoriquesCreateInput = {
    PK_UUID: string;
    InitialesUtilisateur?: string;
    Histoire?: string | null;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Plein?: boolean;
};
export type XHistoriquesUncheckedCreateInput = {
    PK_UUID: string;
    InitialesUtilisateur?: string;
    Histoire?: string | null;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Plein?: boolean;
};
export type XHistoriquesUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    InitialesUtilisateur?: Prisma.StringFieldUpdateOperationsInput | string;
    Histoire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Plein?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XHistoriquesUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    InitialesUtilisateur?: Prisma.StringFieldUpdateOperationsInput | string;
    Histoire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Plein?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XHistoriquesCreateManyInput = {
    PK_UUID: string;
    InitialesUtilisateur?: string;
    Histoire?: string | null;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    Plein?: boolean;
};
export type XHistoriquesUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    InitialesUtilisateur?: Prisma.StringFieldUpdateOperationsInput | string;
    Histoire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Plein?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XHistoriquesUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    InitialesUtilisateur?: Prisma.StringFieldUpdateOperationsInput | string;
    Histoire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Plein?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XHistoriquesCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    InitialesUtilisateur?: Prisma.SortOrder;
    Histoire?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    Plein?: Prisma.SortOrder;
};
export type XHistoriquesMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    InitialesUtilisateur?: Prisma.SortOrder;
    Histoire?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    Plein?: Prisma.SortOrder;
};
export type XHistoriquesMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    InitialesUtilisateur?: Prisma.SortOrder;
    Histoire?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    Plein?: Prisma.SortOrder;
};
export type XHistoriquesSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    InitialesUtilisateur?: boolean;
    Histoire?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Plein?: boolean;
}, ExtArgs["result"]["xHistoriques"]>;
export type XHistoriquesSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    InitialesUtilisateur?: boolean;
    Histoire?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Plein?: boolean;
}, ExtArgs["result"]["xHistoriques"]>;
export type XHistoriquesSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    InitialesUtilisateur?: boolean;
    Histoire?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Plein?: boolean;
}, ExtArgs["result"]["xHistoriques"]>;
export type XHistoriquesSelectScalar = {
    PK_UUID?: boolean;
    InitialesUtilisateur?: boolean;
    Histoire?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    Plein?: boolean;
};
export type XHistoriquesOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "InitialesUtilisateur" | "Histoire" | "DateDebut" | "DateFin" | "Plein", ExtArgs["result"]["xHistoriques"]>;
export type $XHistoriquesPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "XHistoriques";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        InitialesUtilisateur: string;
        Histoire: string | null;
        DateDebut: Date | null;
        DateFin: Date | null;
        Plein: boolean;
    }, ExtArgs["result"]["xHistoriques"]>;
    composites: {};
};
export type XHistoriquesGetPayload<S extends boolean | null | undefined | XHistoriquesDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload, S>;
export type XHistoriquesCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<XHistoriquesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: XHistoriquesCountAggregateInputType | true;
};
export interface XHistoriquesDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['XHistoriques'];
        meta: {
            name: 'XHistoriques';
        };
    };
    findUnique<T extends XHistoriquesFindUniqueArgs>(args: Prisma.SelectSubset<T, XHistoriquesFindUniqueArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends XHistoriquesFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, XHistoriquesFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends XHistoriquesFindFirstArgs>(args?: Prisma.SelectSubset<T, XHistoriquesFindFirstArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends XHistoriquesFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, XHistoriquesFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends XHistoriquesFindManyArgs>(args?: Prisma.SelectSubset<T, XHistoriquesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends XHistoriquesCreateArgs>(args: Prisma.SelectSubset<T, XHistoriquesCreateArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends XHistoriquesCreateManyArgs>(args?: Prisma.SelectSubset<T, XHistoriquesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends XHistoriquesCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, XHistoriquesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends XHistoriquesDeleteArgs>(args: Prisma.SelectSubset<T, XHistoriquesDeleteArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends XHistoriquesUpdateArgs>(args: Prisma.SelectSubset<T, XHistoriquesUpdateArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends XHistoriquesDeleteManyArgs>(args?: Prisma.SelectSubset<T, XHistoriquesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends XHistoriquesUpdateManyArgs>(args: Prisma.SelectSubset<T, XHistoriquesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends XHistoriquesUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, XHistoriquesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends XHistoriquesUpsertArgs>(args: Prisma.SelectSubset<T, XHistoriquesUpsertArgs<ExtArgs>>): Prisma.Prisma__XHistoriquesClient<runtime.Types.Result.GetResult<Prisma.$XHistoriquesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends XHistoriquesCountArgs>(args?: Prisma.Subset<T, XHistoriquesCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], XHistoriquesCountAggregateOutputType> : number>;
    aggregate<T extends XHistoriquesAggregateArgs>(args: Prisma.Subset<T, XHistoriquesAggregateArgs>): Prisma.PrismaPromise<GetXHistoriquesAggregateType<T>>;
    groupBy<T extends XHistoriquesGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: XHistoriquesGroupByArgs['orderBy'];
    } : {
        orderBy?: XHistoriquesGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, XHistoriquesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetXHistoriquesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: XHistoriquesFieldRefs;
}
export interface Prisma__XHistoriquesClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface XHistoriquesFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"XHistoriques", 'String'>;
    readonly InitialesUtilisateur: Prisma.FieldRef<"XHistoriques", 'String'>;
    readonly Histoire: Prisma.FieldRef<"XHistoriques", 'String'>;
    readonly DateDebut: Prisma.FieldRef<"XHistoriques", 'DateTime'>;
    readonly DateFin: Prisma.FieldRef<"XHistoriques", 'DateTime'>;
    readonly Plein: Prisma.FieldRef<"XHistoriques", 'Boolean'>;
}
export type XHistoriquesFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where: Prisma.XHistoriquesWhereUniqueInput;
};
export type XHistoriquesFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where: Prisma.XHistoriquesWhereUniqueInput;
};
export type XHistoriquesFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where?: Prisma.XHistoriquesWhereInput;
    orderBy?: Prisma.XHistoriquesOrderByWithRelationInput | Prisma.XHistoriquesOrderByWithRelationInput[];
    cursor?: Prisma.XHistoriquesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XHistoriquesScalarFieldEnum | Prisma.XHistoriquesScalarFieldEnum[];
};
export type XHistoriquesFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where?: Prisma.XHistoriquesWhereInput;
    orderBy?: Prisma.XHistoriquesOrderByWithRelationInput | Prisma.XHistoriquesOrderByWithRelationInput[];
    cursor?: Prisma.XHistoriquesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XHistoriquesScalarFieldEnum | Prisma.XHistoriquesScalarFieldEnum[];
};
export type XHistoriquesFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where?: Prisma.XHistoriquesWhereInput;
    orderBy?: Prisma.XHistoriquesOrderByWithRelationInput | Prisma.XHistoriquesOrderByWithRelationInput[];
    cursor?: Prisma.XHistoriquesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XHistoriquesScalarFieldEnum | Prisma.XHistoriquesScalarFieldEnum[];
};
export type XHistoriquesCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XHistoriquesCreateInput, Prisma.XHistoriquesUncheckedCreateInput>;
};
export type XHistoriquesCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XHistoriquesCreateManyInput | Prisma.XHistoriquesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XHistoriquesCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    data: Prisma.XHistoriquesCreateManyInput | Prisma.XHistoriquesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XHistoriquesUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XHistoriquesUpdateInput, Prisma.XHistoriquesUncheckedUpdateInput>;
    where: Prisma.XHistoriquesWhereUniqueInput;
};
export type XHistoriquesUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.XHistoriquesUpdateManyMutationInput, Prisma.XHistoriquesUncheckedUpdateManyInput>;
    where?: Prisma.XHistoriquesWhereInput;
    limit?: number;
};
export type XHistoriquesUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XHistoriquesUpdateManyMutationInput, Prisma.XHistoriquesUncheckedUpdateManyInput>;
    where?: Prisma.XHistoriquesWhereInput;
    limit?: number;
};
export type XHistoriquesUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where: Prisma.XHistoriquesWhereUniqueInput;
    create: Prisma.XOR<Prisma.XHistoriquesCreateInput, Prisma.XHistoriquesUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.XHistoriquesUpdateInput, Prisma.XHistoriquesUncheckedUpdateInput>;
};
export type XHistoriquesDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
    where: Prisma.XHistoriquesWhereUniqueInput;
};
export type XHistoriquesDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XHistoriquesWhereInput;
    limit?: number;
};
export type XHistoriquesDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XHistoriquesSelect<ExtArgs> | null;
    omit?: Prisma.XHistoriquesOmit<ExtArgs> | null;
};
