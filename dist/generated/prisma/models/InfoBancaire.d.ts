import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type InfoBancaireModel = runtime.Types.Result.DefaultSelection<Prisma.$InfoBancairePayload>;
export type AggregateInfoBancaire = {
    _count: InfoBancaireCountAggregateOutputType | null;
    _min: InfoBancaireMinAggregateOutputType | null;
    _max: InfoBancaireMaxAggregateOutputType | null;
};
export type InfoBancaireMinAggregateOutputType = {
    PK_UUID: string | null;
    Infos: runtime.Bytes | null;
};
export type InfoBancaireMaxAggregateOutputType = {
    PK_UUID: string | null;
    Infos: runtime.Bytes | null;
};
export type InfoBancaireCountAggregateOutputType = {
    PK_UUID: number;
    Infos: number;
    _all: number;
};
export type InfoBancaireMinAggregateInputType = {
    PK_UUID?: true;
    Infos?: true;
};
export type InfoBancaireMaxAggregateInputType = {
    PK_UUID?: true;
    Infos?: true;
};
export type InfoBancaireCountAggregateInputType = {
    PK_UUID?: true;
    Infos?: true;
    _all?: true;
};
export type InfoBancaireAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.InfoBancaireWhereInput;
    orderBy?: Prisma.InfoBancaireOrderByWithRelationInput | Prisma.InfoBancaireOrderByWithRelationInput[];
    cursor?: Prisma.InfoBancaireWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | InfoBancaireCountAggregateInputType;
    _min?: InfoBancaireMinAggregateInputType;
    _max?: InfoBancaireMaxAggregateInputType;
};
export type GetInfoBancaireAggregateType<T extends InfoBancaireAggregateArgs> = {
    [P in keyof T & keyof AggregateInfoBancaire]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateInfoBancaire[P]> : Prisma.GetScalarType<T[P], AggregateInfoBancaire[P]>;
};
export type InfoBancaireGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.InfoBancaireWhereInput;
    orderBy?: Prisma.InfoBancaireOrderByWithAggregationInput | Prisma.InfoBancaireOrderByWithAggregationInput[];
    by: Prisma.InfoBancaireScalarFieldEnum[] | Prisma.InfoBancaireScalarFieldEnum;
    having?: Prisma.InfoBancaireScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: InfoBancaireCountAggregateInputType | true;
    _min?: InfoBancaireMinAggregateInputType;
    _max?: InfoBancaireMaxAggregateInputType;
};
export type InfoBancaireGroupByOutputType = {
    PK_UUID: string;
    Infos: runtime.Bytes | null;
    _count: InfoBancaireCountAggregateOutputType | null;
    _min: InfoBancaireMinAggregateOutputType | null;
    _max: InfoBancaireMaxAggregateOutputType | null;
};
export type GetInfoBancaireGroupByPayload<T extends InfoBancaireGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<InfoBancaireGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof InfoBancaireGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], InfoBancaireGroupByOutputType[P]> : Prisma.GetScalarType<T[P], InfoBancaireGroupByOutputType[P]>;
}>>;
export type InfoBancaireWhereInput = {
    AND?: Prisma.InfoBancaireWhereInput | Prisma.InfoBancaireWhereInput[];
    OR?: Prisma.InfoBancaireWhereInput[];
    NOT?: Prisma.InfoBancaireWhereInput | Prisma.InfoBancaireWhereInput[];
    PK_UUID?: Prisma.StringFilter<"InfoBancaire"> | string;
    Infos?: Prisma.BytesNullableFilter<"InfoBancaire"> | runtime.Bytes | null;
    oneMembre?: Prisma.XOR<Prisma.MembresScalarRelationFilter, Prisma.MembresWhereInput>;
};
export type InfoBancaireOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Infos?: Prisma.SortOrderInput | Prisma.SortOrder;
    oneMembre?: Prisma.MembresOrderByWithRelationInput;
};
export type InfoBancaireWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.InfoBancaireWhereInput | Prisma.InfoBancaireWhereInput[];
    OR?: Prisma.InfoBancaireWhereInput[];
    NOT?: Prisma.InfoBancaireWhereInput | Prisma.InfoBancaireWhereInput[];
    Infos?: Prisma.BytesNullableFilter<"InfoBancaire"> | runtime.Bytes | null;
    oneMembre?: Prisma.XOR<Prisma.MembresScalarRelationFilter, Prisma.MembresWhereInput>;
}, "PK_UUID">;
export type InfoBancaireOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Infos?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.InfoBancaireCountOrderByAggregateInput;
    _max?: Prisma.InfoBancaireMaxOrderByAggregateInput;
    _min?: Prisma.InfoBancaireMinOrderByAggregateInput;
};
export type InfoBancaireScalarWhereWithAggregatesInput = {
    AND?: Prisma.InfoBancaireScalarWhereWithAggregatesInput | Prisma.InfoBancaireScalarWhereWithAggregatesInput[];
    OR?: Prisma.InfoBancaireScalarWhereWithAggregatesInput[];
    NOT?: Prisma.InfoBancaireScalarWhereWithAggregatesInput | Prisma.InfoBancaireScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"InfoBancaire"> | string;
    Infos?: Prisma.BytesNullableWithAggregatesFilter<"InfoBancaire"> | runtime.Bytes | null;
};
export type InfoBancaireCreateInput = {
    Infos?: runtime.Bytes | null;
    oneMembre: Prisma.MembresCreateNestedOneWithoutAllInfoBancaireInput;
};
export type InfoBancaireUncheckedCreateInput = {
    PK_UUID: string;
    Infos?: runtime.Bytes | null;
};
export type InfoBancaireUpdateInput = {
    Infos?: Prisma.NullableBytesFieldUpdateOperationsInput | runtime.Bytes | null;
    oneMembre?: Prisma.MembresUpdateOneRequiredWithoutAllInfoBancaireNestedInput;
};
export type InfoBancaireUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Infos?: Prisma.NullableBytesFieldUpdateOperationsInput | runtime.Bytes | null;
};
export type InfoBancaireCreateManyInput = {
    PK_UUID: string;
    Infos?: runtime.Bytes | null;
};
export type InfoBancaireUpdateManyMutationInput = {
    Infos?: Prisma.NullableBytesFieldUpdateOperationsInput | runtime.Bytes | null;
};
export type InfoBancaireUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Infos?: Prisma.NullableBytesFieldUpdateOperationsInput | runtime.Bytes | null;
};
export type InfoBancaireNullableScalarRelationFilter = {
    is?: Prisma.InfoBancaireWhereInput | null;
    isNot?: Prisma.InfoBancaireWhereInput | null;
};
export type InfoBancaireCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Infos?: Prisma.SortOrder;
};
export type InfoBancaireMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Infos?: Prisma.SortOrder;
};
export type InfoBancaireMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Infos?: Prisma.SortOrder;
};
export type InfoBancaireCreateNestedOneWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.InfoBancaireCreateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedCreateWithoutOneMembreInput>;
    connectOrCreate?: Prisma.InfoBancaireCreateOrConnectWithoutOneMembreInput;
    connect?: Prisma.InfoBancaireWhereUniqueInput;
};
export type InfoBancaireUncheckedCreateNestedOneWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.InfoBancaireCreateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedCreateWithoutOneMembreInput>;
    connectOrCreate?: Prisma.InfoBancaireCreateOrConnectWithoutOneMembreInput;
    connect?: Prisma.InfoBancaireWhereUniqueInput;
};
export type InfoBancaireUpdateOneWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.InfoBancaireCreateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedCreateWithoutOneMembreInput>;
    connectOrCreate?: Prisma.InfoBancaireCreateOrConnectWithoutOneMembreInput;
    upsert?: Prisma.InfoBancaireUpsertWithoutOneMembreInput;
    disconnect?: Prisma.InfoBancaireWhereInput | boolean;
    delete?: Prisma.InfoBancaireWhereInput | boolean;
    connect?: Prisma.InfoBancaireWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.InfoBancaireUpdateToOneWithWhereWithoutOneMembreInput, Prisma.InfoBancaireUpdateWithoutOneMembreInput>, Prisma.InfoBancaireUncheckedUpdateWithoutOneMembreInput>;
};
export type InfoBancaireUncheckedUpdateOneWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.InfoBancaireCreateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedCreateWithoutOneMembreInput>;
    connectOrCreate?: Prisma.InfoBancaireCreateOrConnectWithoutOneMembreInput;
    upsert?: Prisma.InfoBancaireUpsertWithoutOneMembreInput;
    disconnect?: Prisma.InfoBancaireWhereInput | boolean;
    delete?: Prisma.InfoBancaireWhereInput | boolean;
    connect?: Prisma.InfoBancaireWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.InfoBancaireUpdateToOneWithWhereWithoutOneMembreInput, Prisma.InfoBancaireUpdateWithoutOneMembreInput>, Prisma.InfoBancaireUncheckedUpdateWithoutOneMembreInput>;
};
export type NullableBytesFieldUpdateOperationsInput = {
    set?: runtime.Bytes | null;
};
export type InfoBancaireCreateWithoutOneMembreInput = {
    Infos?: runtime.Bytes | null;
};
export type InfoBancaireUncheckedCreateWithoutOneMembreInput = {
    Infos?: runtime.Bytes | null;
};
export type InfoBancaireCreateOrConnectWithoutOneMembreInput = {
    where: Prisma.InfoBancaireWhereUniqueInput;
    create: Prisma.XOR<Prisma.InfoBancaireCreateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedCreateWithoutOneMembreInput>;
};
export type InfoBancaireUpsertWithoutOneMembreInput = {
    update: Prisma.XOR<Prisma.InfoBancaireUpdateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedUpdateWithoutOneMembreInput>;
    create: Prisma.XOR<Prisma.InfoBancaireCreateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedCreateWithoutOneMembreInput>;
    where?: Prisma.InfoBancaireWhereInput;
};
export type InfoBancaireUpdateToOneWithWhereWithoutOneMembreInput = {
    where?: Prisma.InfoBancaireWhereInput;
    data: Prisma.XOR<Prisma.InfoBancaireUpdateWithoutOneMembreInput, Prisma.InfoBancaireUncheckedUpdateWithoutOneMembreInput>;
};
export type InfoBancaireUpdateWithoutOneMembreInput = {
    Infos?: Prisma.NullableBytesFieldUpdateOperationsInput | runtime.Bytes | null;
};
export type InfoBancaireUncheckedUpdateWithoutOneMembreInput = {
    Infos?: Prisma.NullableBytesFieldUpdateOperationsInput | runtime.Bytes | null;
};
export type InfoBancaireSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Infos?: boolean;
    oneMembre?: boolean | Prisma.MembresDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["infoBancaire"]>;
export type InfoBancaireSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Infos?: boolean;
    oneMembre?: boolean | Prisma.MembresDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["infoBancaire"]>;
export type InfoBancaireSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Infos?: boolean;
    oneMembre?: boolean | Prisma.MembresDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["infoBancaire"]>;
export type InfoBancaireSelectScalar = {
    PK_UUID?: boolean;
    Infos?: boolean;
};
export type InfoBancaireOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Infos", ExtArgs["result"]["infoBancaire"]>;
export type InfoBancaireInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.MembresDefaultArgs<ExtArgs>;
};
export type InfoBancaireIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.MembresDefaultArgs<ExtArgs>;
};
export type InfoBancaireIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.MembresDefaultArgs<ExtArgs>;
};
export type $InfoBancairePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "InfoBancaire";
    objects: {
        oneMembre: Prisma.$MembresPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Infos: runtime.Bytes | null;
    }, ExtArgs["result"]["infoBancaire"]>;
    composites: {};
};
export type InfoBancaireGetPayload<S extends boolean | null | undefined | InfoBancaireDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload, S>;
export type InfoBancaireCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<InfoBancaireFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: InfoBancaireCountAggregateInputType | true;
};
export interface InfoBancaireDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['InfoBancaire'];
        meta: {
            name: 'InfoBancaire';
        };
    };
    findUnique<T extends InfoBancaireFindUniqueArgs>(args: Prisma.SelectSubset<T, InfoBancaireFindUniqueArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends InfoBancaireFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, InfoBancaireFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends InfoBancaireFindFirstArgs>(args?: Prisma.SelectSubset<T, InfoBancaireFindFirstArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends InfoBancaireFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, InfoBancaireFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends InfoBancaireFindManyArgs>(args?: Prisma.SelectSubset<T, InfoBancaireFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends InfoBancaireCreateArgs>(args: Prisma.SelectSubset<T, InfoBancaireCreateArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends InfoBancaireCreateManyArgs>(args?: Prisma.SelectSubset<T, InfoBancaireCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends InfoBancaireCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, InfoBancaireCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends InfoBancaireDeleteArgs>(args: Prisma.SelectSubset<T, InfoBancaireDeleteArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends InfoBancaireUpdateArgs>(args: Prisma.SelectSubset<T, InfoBancaireUpdateArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends InfoBancaireDeleteManyArgs>(args?: Prisma.SelectSubset<T, InfoBancaireDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends InfoBancaireUpdateManyArgs>(args: Prisma.SelectSubset<T, InfoBancaireUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends InfoBancaireUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, InfoBancaireUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends InfoBancaireUpsertArgs>(args: Prisma.SelectSubset<T, InfoBancaireUpsertArgs<ExtArgs>>): Prisma.Prisma__InfoBancaireClient<runtime.Types.Result.GetResult<Prisma.$InfoBancairePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends InfoBancaireCountArgs>(args?: Prisma.Subset<T, InfoBancaireCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], InfoBancaireCountAggregateOutputType> : number>;
    aggregate<T extends InfoBancaireAggregateArgs>(args: Prisma.Subset<T, InfoBancaireAggregateArgs>): Prisma.PrismaPromise<GetInfoBancaireAggregateType<T>>;
    groupBy<T extends InfoBancaireGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: InfoBancaireGroupByArgs['orderBy'];
    } : {
        orderBy?: InfoBancaireGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, InfoBancaireGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetInfoBancaireGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: InfoBancaireFieldRefs;
}
export interface Prisma__InfoBancaireClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneMembre<T extends Prisma.MembresDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.MembresDefaultArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface InfoBancaireFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"InfoBancaire", 'String'>;
    readonly Infos: Prisma.FieldRef<"InfoBancaire", 'Bytes'>;
}
export type InfoBancaireFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where: Prisma.InfoBancaireWhereUniqueInput;
};
export type InfoBancaireFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where: Prisma.InfoBancaireWhereUniqueInput;
};
export type InfoBancaireFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where?: Prisma.InfoBancaireWhereInput;
    orderBy?: Prisma.InfoBancaireOrderByWithRelationInput | Prisma.InfoBancaireOrderByWithRelationInput[];
    cursor?: Prisma.InfoBancaireWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.InfoBancaireScalarFieldEnum | Prisma.InfoBancaireScalarFieldEnum[];
};
export type InfoBancaireFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where?: Prisma.InfoBancaireWhereInput;
    orderBy?: Prisma.InfoBancaireOrderByWithRelationInput | Prisma.InfoBancaireOrderByWithRelationInput[];
    cursor?: Prisma.InfoBancaireWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.InfoBancaireScalarFieldEnum | Prisma.InfoBancaireScalarFieldEnum[];
};
export type InfoBancaireFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where?: Prisma.InfoBancaireWhereInput;
    orderBy?: Prisma.InfoBancaireOrderByWithRelationInput | Prisma.InfoBancaireOrderByWithRelationInput[];
    cursor?: Prisma.InfoBancaireWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.InfoBancaireScalarFieldEnum | Prisma.InfoBancaireScalarFieldEnum[];
};
export type InfoBancaireCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.InfoBancaireCreateInput, Prisma.InfoBancaireUncheckedCreateInput>;
};
export type InfoBancaireCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.InfoBancaireCreateManyInput | Prisma.InfoBancaireCreateManyInput[];
    skipDuplicates?: boolean;
};
export type InfoBancaireCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    data: Prisma.InfoBancaireCreateManyInput | Prisma.InfoBancaireCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.InfoBancaireIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type InfoBancaireUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.InfoBancaireUpdateInput, Prisma.InfoBancaireUncheckedUpdateInput>;
    where: Prisma.InfoBancaireWhereUniqueInput;
};
export type InfoBancaireUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.InfoBancaireUpdateManyMutationInput, Prisma.InfoBancaireUncheckedUpdateManyInput>;
    where?: Prisma.InfoBancaireWhereInput;
    limit?: number;
};
export type InfoBancaireUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.InfoBancaireUpdateManyMutationInput, Prisma.InfoBancaireUncheckedUpdateManyInput>;
    where?: Prisma.InfoBancaireWhereInput;
    limit?: number;
    include?: Prisma.InfoBancaireIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type InfoBancaireUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where: Prisma.InfoBancaireWhereUniqueInput;
    create: Prisma.XOR<Prisma.InfoBancaireCreateInput, Prisma.InfoBancaireUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.InfoBancaireUpdateInput, Prisma.InfoBancaireUncheckedUpdateInput>;
};
export type InfoBancaireDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
    where: Prisma.InfoBancaireWhereUniqueInput;
};
export type InfoBancaireDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.InfoBancaireWhereInput;
    limit?: number;
};
export type InfoBancaireDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InfoBancaireSelect<ExtArgs> | null;
    omit?: Prisma.InfoBancaireOmit<ExtArgs> | null;
    include?: Prisma.InfoBancaireInclude<ExtArgs> | null;
};
