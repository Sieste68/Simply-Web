import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type XTachesDeFondModel = runtime.Types.Result.DefaultSelection<Prisma.$XTachesDeFondPayload>;
export type AggregateXTachesDeFond = {
    _count: XTachesDeFondCountAggregateOutputType | null;
    _avg: XTachesDeFondAvgAggregateOutputType | null;
    _sum: XTachesDeFondSumAggregateOutputType | null;
    _min: XTachesDeFondMinAggregateOutputType | null;
    _max: XTachesDeFondMaxAggregateOutputType | null;
};
export type XTachesDeFondAvgAggregateOutputType = {
    OrdrePassage: number | null;
};
export type XTachesDeFondSumAggregateOutputType = {
    OrdrePassage: number | null;
};
export type XTachesDeFondMinAggregateOutputType = {
    PK_UUID: string | null;
    BlobTdF: string | null;
    OrdrePassage: number | null;
};
export type XTachesDeFondMaxAggregateOutputType = {
    PK_UUID: string | null;
    BlobTdF: string | null;
    OrdrePassage: number | null;
};
export type XTachesDeFondCountAggregateOutputType = {
    PK_UUID: number;
    ObjetTdF: number;
    BlobTdF: number;
    OrdrePassage: number;
    _all: number;
};
export type XTachesDeFondAvgAggregateInputType = {
    OrdrePassage?: true;
};
export type XTachesDeFondSumAggregateInputType = {
    OrdrePassage?: true;
};
export type XTachesDeFondMinAggregateInputType = {
    PK_UUID?: true;
    BlobTdF?: true;
    OrdrePassage?: true;
};
export type XTachesDeFondMaxAggregateInputType = {
    PK_UUID?: true;
    BlobTdF?: true;
    OrdrePassage?: true;
};
export type XTachesDeFondCountAggregateInputType = {
    PK_UUID?: true;
    ObjetTdF?: true;
    BlobTdF?: true;
    OrdrePassage?: true;
    _all?: true;
};
export type XTachesDeFondAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XTachesDeFondWhereInput;
    orderBy?: Prisma.XTachesDeFondOrderByWithRelationInput | Prisma.XTachesDeFondOrderByWithRelationInput[];
    cursor?: Prisma.XTachesDeFondWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | XTachesDeFondCountAggregateInputType;
    _avg?: XTachesDeFondAvgAggregateInputType;
    _sum?: XTachesDeFondSumAggregateInputType;
    _min?: XTachesDeFondMinAggregateInputType;
    _max?: XTachesDeFondMaxAggregateInputType;
};
export type GetXTachesDeFondAggregateType<T extends XTachesDeFondAggregateArgs> = {
    [P in keyof T & keyof AggregateXTachesDeFond]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateXTachesDeFond[P]> : Prisma.GetScalarType<T[P], AggregateXTachesDeFond[P]>;
};
export type XTachesDeFondGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XTachesDeFondWhereInput;
    orderBy?: Prisma.XTachesDeFondOrderByWithAggregationInput | Prisma.XTachesDeFondOrderByWithAggregationInput[];
    by: Prisma.XTachesDeFondScalarFieldEnum[] | Prisma.XTachesDeFondScalarFieldEnum;
    having?: Prisma.XTachesDeFondScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: XTachesDeFondCountAggregateInputType | true;
    _avg?: XTachesDeFondAvgAggregateInputType;
    _sum?: XTachesDeFondSumAggregateInputType;
    _min?: XTachesDeFondMinAggregateInputType;
    _max?: XTachesDeFondMaxAggregateInputType;
};
export type XTachesDeFondGroupByOutputType = {
    PK_UUID: string;
    ObjetTdF: runtime.JsonValue | null;
    BlobTdF: string | null;
    OrdrePassage: number;
    _count: XTachesDeFondCountAggregateOutputType | null;
    _avg: XTachesDeFondAvgAggregateOutputType | null;
    _sum: XTachesDeFondSumAggregateOutputType | null;
    _min: XTachesDeFondMinAggregateOutputType | null;
    _max: XTachesDeFondMaxAggregateOutputType | null;
};
export type GetXTachesDeFondGroupByPayload<T extends XTachesDeFondGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<XTachesDeFondGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof XTachesDeFondGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], XTachesDeFondGroupByOutputType[P]> : Prisma.GetScalarType<T[P], XTachesDeFondGroupByOutputType[P]>;
}>>;
export type XTachesDeFondWhereInput = {
    AND?: Prisma.XTachesDeFondWhereInput | Prisma.XTachesDeFondWhereInput[];
    OR?: Prisma.XTachesDeFondWhereInput[];
    NOT?: Prisma.XTachesDeFondWhereInput | Prisma.XTachesDeFondWhereInput[];
    PK_UUID?: Prisma.StringFilter<"XTachesDeFond"> | string;
    ObjetTdF?: Prisma.JsonNullableFilter<"XTachesDeFond">;
    BlobTdF?: Prisma.StringNullableFilter<"XTachesDeFond"> | string | null;
    OrdrePassage?: Prisma.IntFilter<"XTachesDeFond"> | number;
};
export type XTachesDeFondOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    ObjetTdF?: Prisma.SortOrderInput | Prisma.SortOrder;
    BlobTdF?: Prisma.SortOrderInput | Prisma.SortOrder;
    OrdrePassage?: Prisma.SortOrder;
};
export type XTachesDeFondWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.XTachesDeFondWhereInput | Prisma.XTachesDeFondWhereInput[];
    OR?: Prisma.XTachesDeFondWhereInput[];
    NOT?: Prisma.XTachesDeFondWhereInput | Prisma.XTachesDeFondWhereInput[];
    ObjetTdF?: Prisma.JsonNullableFilter<"XTachesDeFond">;
    BlobTdF?: Prisma.StringNullableFilter<"XTachesDeFond"> | string | null;
    OrdrePassage?: Prisma.IntFilter<"XTachesDeFond"> | number;
}, "PK_UUID">;
export type XTachesDeFondOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    ObjetTdF?: Prisma.SortOrderInput | Prisma.SortOrder;
    BlobTdF?: Prisma.SortOrderInput | Prisma.SortOrder;
    OrdrePassage?: Prisma.SortOrder;
    _count?: Prisma.XTachesDeFondCountOrderByAggregateInput;
    _avg?: Prisma.XTachesDeFondAvgOrderByAggregateInput;
    _max?: Prisma.XTachesDeFondMaxOrderByAggregateInput;
    _min?: Prisma.XTachesDeFondMinOrderByAggregateInput;
    _sum?: Prisma.XTachesDeFondSumOrderByAggregateInput;
};
export type XTachesDeFondScalarWhereWithAggregatesInput = {
    AND?: Prisma.XTachesDeFondScalarWhereWithAggregatesInput | Prisma.XTachesDeFondScalarWhereWithAggregatesInput[];
    OR?: Prisma.XTachesDeFondScalarWhereWithAggregatesInput[];
    NOT?: Prisma.XTachesDeFondScalarWhereWithAggregatesInput | Prisma.XTachesDeFondScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"XTachesDeFond"> | string;
    ObjetTdF?: Prisma.JsonNullableWithAggregatesFilter<"XTachesDeFond">;
    BlobTdF?: Prisma.StringNullableWithAggregatesFilter<"XTachesDeFond"> | string | null;
    OrdrePassage?: Prisma.IntWithAggregatesFilter<"XTachesDeFond"> | number;
};
export type XTachesDeFondCreateInput = {
    PK_UUID: string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: string | null;
    OrdrePassage?: number;
};
export type XTachesDeFondUncheckedCreateInput = {
    PK_UUID: string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: string | null;
    OrdrePassage?: number;
};
export type XTachesDeFondUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    OrdrePassage?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XTachesDeFondUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    OrdrePassage?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XTachesDeFondCreateManyInput = {
    PK_UUID: string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: string | null;
    OrdrePassage?: number;
};
export type XTachesDeFondUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    OrdrePassage?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XTachesDeFondUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ObjetTdF?: Prisma.NullableJsonNullValueInput | runtime.InputJsonValue;
    BlobTdF?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    OrdrePassage?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type XTachesDeFondCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    ObjetTdF?: Prisma.SortOrder;
    BlobTdF?: Prisma.SortOrder;
    OrdrePassage?: Prisma.SortOrder;
};
export type XTachesDeFondAvgOrderByAggregateInput = {
    OrdrePassage?: Prisma.SortOrder;
};
export type XTachesDeFondMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    BlobTdF?: Prisma.SortOrder;
    OrdrePassage?: Prisma.SortOrder;
};
export type XTachesDeFondMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    BlobTdF?: Prisma.SortOrder;
    OrdrePassage?: Prisma.SortOrder;
};
export type XTachesDeFondSumOrderByAggregateInput = {
    OrdrePassage?: Prisma.SortOrder;
};
export type XTachesDeFondSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    ObjetTdF?: boolean;
    BlobTdF?: boolean;
    OrdrePassage?: boolean;
}, ExtArgs["result"]["xTachesDeFond"]>;
export type XTachesDeFondSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    ObjetTdF?: boolean;
    BlobTdF?: boolean;
    OrdrePassage?: boolean;
}, ExtArgs["result"]["xTachesDeFond"]>;
export type XTachesDeFondSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    ObjetTdF?: boolean;
    BlobTdF?: boolean;
    OrdrePassage?: boolean;
}, ExtArgs["result"]["xTachesDeFond"]>;
export type XTachesDeFondSelectScalar = {
    PK_UUID?: boolean;
    ObjetTdF?: boolean;
    BlobTdF?: boolean;
    OrdrePassage?: boolean;
};
export type XTachesDeFondOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "ObjetTdF" | "BlobTdF" | "OrdrePassage", ExtArgs["result"]["xTachesDeFond"]>;
export type $XTachesDeFondPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "XTachesDeFond";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        ObjetTdF: runtime.JsonValue | null;
        BlobTdF: string | null;
        OrdrePassage: number;
    }, ExtArgs["result"]["xTachesDeFond"]>;
    composites: {};
};
export type XTachesDeFondGetPayload<S extends boolean | null | undefined | XTachesDeFondDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload, S>;
export type XTachesDeFondCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<XTachesDeFondFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: XTachesDeFondCountAggregateInputType | true;
};
export interface XTachesDeFondDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['XTachesDeFond'];
        meta: {
            name: 'XTachesDeFond';
        };
    };
    findUnique<T extends XTachesDeFondFindUniqueArgs>(args: Prisma.SelectSubset<T, XTachesDeFondFindUniqueArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends XTachesDeFondFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, XTachesDeFondFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends XTachesDeFondFindFirstArgs>(args?: Prisma.SelectSubset<T, XTachesDeFondFindFirstArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends XTachesDeFondFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, XTachesDeFondFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends XTachesDeFondFindManyArgs>(args?: Prisma.SelectSubset<T, XTachesDeFondFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends XTachesDeFondCreateArgs>(args: Prisma.SelectSubset<T, XTachesDeFondCreateArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends XTachesDeFondCreateManyArgs>(args?: Prisma.SelectSubset<T, XTachesDeFondCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends XTachesDeFondCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, XTachesDeFondCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends XTachesDeFondDeleteArgs>(args: Prisma.SelectSubset<T, XTachesDeFondDeleteArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends XTachesDeFondUpdateArgs>(args: Prisma.SelectSubset<T, XTachesDeFondUpdateArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends XTachesDeFondDeleteManyArgs>(args?: Prisma.SelectSubset<T, XTachesDeFondDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends XTachesDeFondUpdateManyArgs>(args: Prisma.SelectSubset<T, XTachesDeFondUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends XTachesDeFondUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, XTachesDeFondUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends XTachesDeFondUpsertArgs>(args: Prisma.SelectSubset<T, XTachesDeFondUpsertArgs<ExtArgs>>): Prisma.Prisma__XTachesDeFondClient<runtime.Types.Result.GetResult<Prisma.$XTachesDeFondPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends XTachesDeFondCountArgs>(args?: Prisma.Subset<T, XTachesDeFondCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], XTachesDeFondCountAggregateOutputType> : number>;
    aggregate<T extends XTachesDeFondAggregateArgs>(args: Prisma.Subset<T, XTachesDeFondAggregateArgs>): Prisma.PrismaPromise<GetXTachesDeFondAggregateType<T>>;
    groupBy<T extends XTachesDeFondGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: XTachesDeFondGroupByArgs['orderBy'];
    } : {
        orderBy?: XTachesDeFondGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, XTachesDeFondGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetXTachesDeFondGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: XTachesDeFondFieldRefs;
}
export interface Prisma__XTachesDeFondClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface XTachesDeFondFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"XTachesDeFond", 'String'>;
    readonly ObjetTdF: Prisma.FieldRef<"XTachesDeFond", 'Json'>;
    readonly BlobTdF: Prisma.FieldRef<"XTachesDeFond", 'String'>;
    readonly OrdrePassage: Prisma.FieldRef<"XTachesDeFond", 'Int'>;
}
export type XTachesDeFondFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where: Prisma.XTachesDeFondWhereUniqueInput;
};
export type XTachesDeFondFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where: Prisma.XTachesDeFondWhereUniqueInput;
};
export type XTachesDeFondFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where?: Prisma.XTachesDeFondWhereInput;
    orderBy?: Prisma.XTachesDeFondOrderByWithRelationInput | Prisma.XTachesDeFondOrderByWithRelationInput[];
    cursor?: Prisma.XTachesDeFondWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XTachesDeFondScalarFieldEnum | Prisma.XTachesDeFondScalarFieldEnum[];
};
export type XTachesDeFondFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where?: Prisma.XTachesDeFondWhereInput;
    orderBy?: Prisma.XTachesDeFondOrderByWithRelationInput | Prisma.XTachesDeFondOrderByWithRelationInput[];
    cursor?: Prisma.XTachesDeFondWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XTachesDeFondScalarFieldEnum | Prisma.XTachesDeFondScalarFieldEnum[];
};
export type XTachesDeFondFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where?: Prisma.XTachesDeFondWhereInput;
    orderBy?: Prisma.XTachesDeFondOrderByWithRelationInput | Prisma.XTachesDeFondOrderByWithRelationInput[];
    cursor?: Prisma.XTachesDeFondWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XTachesDeFondScalarFieldEnum | Prisma.XTachesDeFondScalarFieldEnum[];
};
export type XTachesDeFondCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XTachesDeFondCreateInput, Prisma.XTachesDeFondUncheckedCreateInput>;
};
export type XTachesDeFondCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XTachesDeFondCreateManyInput | Prisma.XTachesDeFondCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XTachesDeFondCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    data: Prisma.XTachesDeFondCreateManyInput | Prisma.XTachesDeFondCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XTachesDeFondUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XTachesDeFondUpdateInput, Prisma.XTachesDeFondUncheckedUpdateInput>;
    where: Prisma.XTachesDeFondWhereUniqueInput;
};
export type XTachesDeFondUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.XTachesDeFondUpdateManyMutationInput, Prisma.XTachesDeFondUncheckedUpdateManyInput>;
    where?: Prisma.XTachesDeFondWhereInput;
    limit?: number;
};
export type XTachesDeFondUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XTachesDeFondUpdateManyMutationInput, Prisma.XTachesDeFondUncheckedUpdateManyInput>;
    where?: Prisma.XTachesDeFondWhereInput;
    limit?: number;
};
export type XTachesDeFondUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where: Prisma.XTachesDeFondWhereUniqueInput;
    create: Prisma.XOR<Prisma.XTachesDeFondCreateInput, Prisma.XTachesDeFondUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.XTachesDeFondUpdateInput, Prisma.XTachesDeFondUncheckedUpdateInput>;
};
export type XTachesDeFondDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
    where: Prisma.XTachesDeFondWhereUniqueInput;
};
export type XTachesDeFondDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XTachesDeFondWhereInput;
    limit?: number;
};
export type XTachesDeFondDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XTachesDeFondSelect<ExtArgs> | null;
    omit?: Prisma.XTachesDeFondOmit<ExtArgs> | null;
};
