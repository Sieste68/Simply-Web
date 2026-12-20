import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type CAModel = runtime.Types.Result.DefaultSelection<Prisma.$CAPayload>;
export type AggregateCA = {
    _count: CACountAggregateOutputType | null;
    _min: CAMinAggregateOutputType | null;
    _max: CAMaxAggregateOutputType | null;
};
export type CAMinAggregateOutputType = {
    PK_UUID: string | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    DateAG: Date | null;
    Description: string | null;
};
export type CAMaxAggregateOutputType = {
    PK_UUID: string | null;
    DateDebut: Date | null;
    DateFin: Date | null;
    DateAG: Date | null;
    Description: string | null;
};
export type CACountAggregateOutputType = {
    PK_UUID: number;
    DateDebut: number;
    DateFin: number;
    DateAG: number;
    Description: number;
    _all: number;
};
export type CAMinAggregateInputType = {
    PK_UUID?: true;
    DateDebut?: true;
    DateFin?: true;
    DateAG?: true;
    Description?: true;
};
export type CAMaxAggregateInputType = {
    PK_UUID?: true;
    DateDebut?: true;
    DateFin?: true;
    DateAG?: true;
    Description?: true;
};
export type CACountAggregateInputType = {
    PK_UUID?: true;
    DateDebut?: true;
    DateFin?: true;
    DateAG?: true;
    Description?: true;
    _all?: true;
};
export type CAAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CAWhereInput;
    orderBy?: Prisma.CAOrderByWithRelationInput | Prisma.CAOrderByWithRelationInput[];
    cursor?: Prisma.CAWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | CACountAggregateInputType;
    _min?: CAMinAggregateInputType;
    _max?: CAMaxAggregateInputType;
};
export type GetCAAggregateType<T extends CAAggregateArgs> = {
    [P in keyof T & keyof AggregateCA]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateCA[P]> : Prisma.GetScalarType<T[P], AggregateCA[P]>;
};
export type CAGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CAWhereInput;
    orderBy?: Prisma.CAOrderByWithAggregationInput | Prisma.CAOrderByWithAggregationInput[];
    by: Prisma.CAScalarFieldEnum[] | Prisma.CAScalarFieldEnum;
    having?: Prisma.CAScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: CACountAggregateInputType | true;
    _min?: CAMinAggregateInputType;
    _max?: CAMaxAggregateInputType;
};
export type CAGroupByOutputType = {
    PK_UUID: string;
    DateDebut: Date | null;
    DateFin: Date | null;
    DateAG: Date | null;
    Description: string | null;
    _count: CACountAggregateOutputType | null;
    _min: CAMinAggregateOutputType | null;
    _max: CAMaxAggregateOutputType | null;
};
export type GetCAGroupByPayload<T extends CAGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<CAGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof CAGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], CAGroupByOutputType[P]> : Prisma.GetScalarType<T[P], CAGroupByOutputType[P]>;
}>>;
export type CAWhereInput = {
    AND?: Prisma.CAWhereInput | Prisma.CAWhereInput[];
    OR?: Prisma.CAWhereInput[];
    NOT?: Prisma.CAWhereInput | Prisma.CAWhereInput[];
    PK_UUID?: Prisma.StringFilter<"CA"> | string;
    DateDebut?: Prisma.DateTimeNullableFilter<"CA"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableFilter<"CA"> | Date | string | null;
    DateAG?: Prisma.DateTimeNullableFilter<"CA"> | Date | string | null;
    Description?: Prisma.StringNullableFilter<"CA"> | string | null;
    allMembresCA?: Prisma.CA_MembresListRelationFilter;
};
export type CAOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateFin?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateAG?: Prisma.SortOrderInput | Prisma.SortOrder;
    Description?: Prisma.SortOrderInput | Prisma.SortOrder;
    allMembresCA?: Prisma.CA_MembresOrderByRelationAggregateInput;
};
export type CAWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.CAWhereInput | Prisma.CAWhereInput[];
    OR?: Prisma.CAWhereInput[];
    NOT?: Prisma.CAWhereInput | Prisma.CAWhereInput[];
    DateDebut?: Prisma.DateTimeNullableFilter<"CA"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableFilter<"CA"> | Date | string | null;
    DateAG?: Prisma.DateTimeNullableFilter<"CA"> | Date | string | null;
    Description?: Prisma.StringNullableFilter<"CA"> | string | null;
    allMembresCA?: Prisma.CA_MembresListRelationFilter;
}, "PK_UUID">;
export type CAOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateFin?: Prisma.SortOrderInput | Prisma.SortOrder;
    DateAG?: Prisma.SortOrderInput | Prisma.SortOrder;
    Description?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.CACountOrderByAggregateInput;
    _max?: Prisma.CAMaxOrderByAggregateInput;
    _min?: Prisma.CAMinOrderByAggregateInput;
};
export type CAScalarWhereWithAggregatesInput = {
    AND?: Prisma.CAScalarWhereWithAggregatesInput | Prisma.CAScalarWhereWithAggregatesInput[];
    OR?: Prisma.CAScalarWhereWithAggregatesInput[];
    NOT?: Prisma.CAScalarWhereWithAggregatesInput | Prisma.CAScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"CA"> | string;
    DateDebut?: Prisma.DateTimeNullableWithAggregatesFilter<"CA"> | Date | string | null;
    DateFin?: Prisma.DateTimeNullableWithAggregatesFilter<"CA"> | Date | string | null;
    DateAG?: Prisma.DateTimeNullableWithAggregatesFilter<"CA"> | Date | string | null;
    Description?: Prisma.StringNullableWithAggregatesFilter<"CA"> | string | null;
};
export type CACreateInput = {
    PK_UUID: string;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    DateAG?: Date | string | null;
    Description?: string | null;
    allMembresCA?: Prisma.CA_MembresCreateNestedManyWithoutOneCAInput;
};
export type CAUncheckedCreateInput = {
    PK_UUID: string;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    DateAG?: Date | string | null;
    Description?: string | null;
    allMembresCA?: Prisma.CA_MembresUncheckedCreateNestedManyWithoutOneCAInput;
};
export type CAUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateAG?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    allMembresCA?: Prisma.CA_MembresUpdateManyWithoutOneCANestedInput;
};
export type CAUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateAG?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    allMembresCA?: Prisma.CA_MembresUncheckedUpdateManyWithoutOneCANestedInput;
};
export type CACreateManyInput = {
    PK_UUID: string;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    DateAG?: Date | string | null;
    Description?: string | null;
};
export type CAUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateAG?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CAUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateAG?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CACountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    DateAG?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
};
export type CAMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    DateAG?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
};
export type CAMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    DateDebut?: Prisma.SortOrder;
    DateFin?: Prisma.SortOrder;
    DateAG?: Prisma.SortOrder;
    Description?: Prisma.SortOrder;
};
export type CANullableScalarRelationFilter = {
    is?: Prisma.CAWhereInput | null;
    isNot?: Prisma.CAWhereInput | null;
};
export type CACreateNestedOneWithoutAllMembresCAInput = {
    create?: Prisma.XOR<Prisma.CACreateWithoutAllMembresCAInput, Prisma.CAUncheckedCreateWithoutAllMembresCAInput>;
    connectOrCreate?: Prisma.CACreateOrConnectWithoutAllMembresCAInput;
    connect?: Prisma.CAWhereUniqueInput;
};
export type CAUpdateOneWithoutAllMembresCANestedInput = {
    create?: Prisma.XOR<Prisma.CACreateWithoutAllMembresCAInput, Prisma.CAUncheckedCreateWithoutAllMembresCAInput>;
    connectOrCreate?: Prisma.CACreateOrConnectWithoutAllMembresCAInput;
    upsert?: Prisma.CAUpsertWithoutAllMembresCAInput;
    disconnect?: Prisma.CAWhereInput | boolean;
    delete?: Prisma.CAWhereInput | boolean;
    connect?: Prisma.CAWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.CAUpdateToOneWithWhereWithoutAllMembresCAInput, Prisma.CAUpdateWithoutAllMembresCAInput>, Prisma.CAUncheckedUpdateWithoutAllMembresCAInput>;
};
export type CACreateWithoutAllMembresCAInput = {
    PK_UUID: string;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    DateAG?: Date | string | null;
    Description?: string | null;
};
export type CAUncheckedCreateWithoutAllMembresCAInput = {
    PK_UUID: string;
    DateDebut?: Date | string | null;
    DateFin?: Date | string | null;
    DateAG?: Date | string | null;
    Description?: string | null;
};
export type CACreateOrConnectWithoutAllMembresCAInput = {
    where: Prisma.CAWhereUniqueInput;
    create: Prisma.XOR<Prisma.CACreateWithoutAllMembresCAInput, Prisma.CAUncheckedCreateWithoutAllMembresCAInput>;
};
export type CAUpsertWithoutAllMembresCAInput = {
    update: Prisma.XOR<Prisma.CAUpdateWithoutAllMembresCAInput, Prisma.CAUncheckedUpdateWithoutAllMembresCAInput>;
    create: Prisma.XOR<Prisma.CACreateWithoutAllMembresCAInput, Prisma.CAUncheckedCreateWithoutAllMembresCAInput>;
    where?: Prisma.CAWhereInput;
};
export type CAUpdateToOneWithWhereWithoutAllMembresCAInput = {
    where?: Prisma.CAWhereInput;
    data: Prisma.XOR<Prisma.CAUpdateWithoutAllMembresCAInput, Prisma.CAUncheckedUpdateWithoutAllMembresCAInput>;
};
export type CAUpdateWithoutAllMembresCAInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateAG?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CAUncheckedUpdateWithoutAllMembresCAInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    DateDebut?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateFin?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    DateAG?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Description?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CACountOutputType = {
    allMembresCA: number;
};
export type CACountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allMembresCA?: boolean | CACountOutputTypeCountAllMembresCAArgs;
};
export type CACountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CACountOutputTypeSelect<ExtArgs> | null;
};
export type CACountOutputTypeCountAllMembresCAArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CA_MembresWhereInput;
};
export type CASelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    DateAG?: boolean;
    Description?: boolean;
    allMembresCA?: boolean | Prisma.CA$allMembresCAArgs<ExtArgs>;
    _count?: boolean | Prisma.CACountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["cA"]>;
export type CASelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    DateAG?: boolean;
    Description?: boolean;
}, ExtArgs["result"]["cA"]>;
export type CASelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    DateAG?: boolean;
    Description?: boolean;
}, ExtArgs["result"]["cA"]>;
export type CASelectScalar = {
    PK_UUID?: boolean;
    DateDebut?: boolean;
    DateFin?: boolean;
    DateAG?: boolean;
    Description?: boolean;
};
export type CAOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "DateDebut" | "DateFin" | "DateAG" | "Description", ExtArgs["result"]["cA"]>;
export type CAInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allMembresCA?: boolean | Prisma.CA$allMembresCAArgs<ExtArgs>;
    _count?: boolean | Prisma.CACountOutputTypeDefaultArgs<ExtArgs>;
};
export type CAIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type CAIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $CAPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "CA";
    objects: {
        allMembresCA: Prisma.$CA_MembresPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        DateDebut: Date | null;
        DateFin: Date | null;
        DateAG: Date | null;
        Description: string | null;
    }, ExtArgs["result"]["cA"]>;
    composites: {};
};
export type CAGetPayload<S extends boolean | null | undefined | CADefaultArgs> = runtime.Types.Result.GetResult<Prisma.$CAPayload, S>;
export type CACountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<CAFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: CACountAggregateInputType | true;
};
export interface CADelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['CA'];
        meta: {
            name: 'CA';
        };
    };
    findUnique<T extends CAFindUniqueArgs>(args: Prisma.SelectSubset<T, CAFindUniqueArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends CAFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, CAFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends CAFindFirstArgs>(args?: Prisma.SelectSubset<T, CAFindFirstArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends CAFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, CAFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends CAFindManyArgs>(args?: Prisma.SelectSubset<T, CAFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends CACreateArgs>(args: Prisma.SelectSubset<T, CACreateArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends CACreateManyArgs>(args?: Prisma.SelectSubset<T, CACreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends CACreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, CACreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends CADeleteArgs>(args: Prisma.SelectSubset<T, CADeleteArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends CAUpdateArgs>(args: Prisma.SelectSubset<T, CAUpdateArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends CADeleteManyArgs>(args?: Prisma.SelectSubset<T, CADeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends CAUpdateManyArgs>(args: Prisma.SelectSubset<T, CAUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends CAUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, CAUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends CAUpsertArgs>(args: Prisma.SelectSubset<T, CAUpsertArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends CACountArgs>(args?: Prisma.Subset<T, CACountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], CACountAggregateOutputType> : number>;
    aggregate<T extends CAAggregateArgs>(args: Prisma.Subset<T, CAAggregateArgs>): Prisma.PrismaPromise<GetCAAggregateType<T>>;
    groupBy<T extends CAGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: CAGroupByArgs['orderBy'];
    } : {
        orderBy?: CAGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, CAGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCAGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: CAFieldRefs;
}
export interface Prisma__CAClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    allMembresCA<T extends Prisma.CA$allMembresCAArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.CA$allMembresCAArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface CAFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"CA", 'String'>;
    readonly DateDebut: Prisma.FieldRef<"CA", 'DateTime'>;
    readonly DateFin: Prisma.FieldRef<"CA", 'DateTime'>;
    readonly DateAG: Prisma.FieldRef<"CA", 'DateTime'>;
    readonly Description: Prisma.FieldRef<"CA", 'String'>;
}
export type CAFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where: Prisma.CAWhereUniqueInput;
};
export type CAFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where: Prisma.CAWhereUniqueInput;
};
export type CAFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where?: Prisma.CAWhereInput;
    orderBy?: Prisma.CAOrderByWithRelationInput | Prisma.CAOrderByWithRelationInput[];
    cursor?: Prisma.CAWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CAScalarFieldEnum | Prisma.CAScalarFieldEnum[];
};
export type CAFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where?: Prisma.CAWhereInput;
    orderBy?: Prisma.CAOrderByWithRelationInput | Prisma.CAOrderByWithRelationInput[];
    cursor?: Prisma.CAWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CAScalarFieldEnum | Prisma.CAScalarFieldEnum[];
};
export type CAFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where?: Prisma.CAWhereInput;
    orderBy?: Prisma.CAOrderByWithRelationInput | Prisma.CAOrderByWithRelationInput[];
    cursor?: Prisma.CAWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CAScalarFieldEnum | Prisma.CAScalarFieldEnum[];
};
export type CACreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CACreateInput, Prisma.CAUncheckedCreateInput>;
};
export type CACreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.CACreateManyInput | Prisma.CACreateManyInput[];
    skipDuplicates?: boolean;
};
export type CACreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    data: Prisma.CACreateManyInput | Prisma.CACreateManyInput[];
    skipDuplicates?: boolean;
};
export type CAUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CAUpdateInput, Prisma.CAUncheckedUpdateInput>;
    where: Prisma.CAWhereUniqueInput;
};
export type CAUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.CAUpdateManyMutationInput, Prisma.CAUncheckedUpdateManyInput>;
    where?: Prisma.CAWhereInput;
    limit?: number;
};
export type CAUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CAUpdateManyMutationInput, Prisma.CAUncheckedUpdateManyInput>;
    where?: Prisma.CAWhereInput;
    limit?: number;
};
export type CAUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where: Prisma.CAWhereUniqueInput;
    create: Prisma.XOR<Prisma.CACreateInput, Prisma.CAUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.CAUpdateInput, Prisma.CAUncheckedUpdateInput>;
};
export type CADeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where: Prisma.CAWhereUniqueInput;
};
export type CADeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CAWhereInput;
    limit?: number;
};
export type CA$allMembresCAArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where?: Prisma.CA_MembresWhereInput;
    orderBy?: Prisma.CA_MembresOrderByWithRelationInput | Prisma.CA_MembresOrderByWithRelationInput[];
    cursor?: Prisma.CA_MembresWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CA_MembresScalarFieldEnum | Prisma.CA_MembresScalarFieldEnum[];
};
export type CADefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
};
